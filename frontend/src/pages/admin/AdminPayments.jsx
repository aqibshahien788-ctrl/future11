import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Textarea } from '../../components/ui/textarea';
import axios from 'axios';
import { toast } from '../../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminPayments = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  const token = localStorage.getItem('future11_token');

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/admin/payments/pending`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPayments(response.data);
    } catch (error) {
      toast({ 
        title: "Error", 
        description: "Failed to fetch payment requests",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (paymentId) => {
    setProcessing(true);
    try {
      await axios.put(
        `${API}/admin/payments/${paymentId}/approve`,
        null,
        {
          params: { admin_notes: adminNotes },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      toast({ title: "Success", description: "Payment approved and money added to wallet" });
      setAdminNotes('');
      await fetchPayments();
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to approve payment",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (paymentId) => {
    if (!adminNotes.trim()) {
      toast({ title: "Error", description: "Please provide a reason for rejection", variant: "destructive" });
      return;
    }

    setProcessing(true);
    try {
      await axios.put(
        `${API}/admin/payments/${paymentId}/reject`,
        null,
        {
          params: { admin_notes: adminNotes },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      toast({ title: "Success", description: "Payment request rejected" });
      setAdminNotes('');
      await fetchPayments();
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to reject payment",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold">Pending Payment Requests</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <p className="text-center text-gray-600">Loading payment requests...</p>
        ) : payments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-600">No pending payment requests</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {payments.map((payment) => (
              <Card key={payment.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <p className="font-bold text-xl">₹{payment.amount.toFixed(2)}</p>
                        <Badge>{payment.status}</Badge>
                        <Badge variant="outline">{payment.payment_method.toUpperCase()}</Badge>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p><span className="font-semibold">User:</span> {payment.user_name || 'N/A'} ({payment.user_phone})</p>
                        {payment.utr_number && (
                          <p><span className="font-semibold">UTR:</span> {payment.utr_number}</p>
                        )}
                        <p><span className="font-semibold">Requested:</span> {new Date(payment.created_at).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Approve Payment Request</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p>Amount: <span className="font-bold">₹{payment.amount}</span></p>
                            <p>User: {payment.user_name} ({payment.user_phone})</p>
                            <p>Method: {payment.payment_method.toUpperCase()}</p>
                            {payment.utr_number && <p>UTR: {payment.utr_number}</p>}
                            <Textarea
                              placeholder="Admin notes (optional)"
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                            />
                            <Button 
                              className="w-full bg-green-600 hover:bg-green-700"
                              onClick={() => handleApprove(payment.id)}
                              disabled={processing}
                            >
                              {processing ? 'Processing...' : 'Confirm Approval & Add Money'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="destructive"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Reject Payment Request</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Textarea
                              placeholder="Reason for rejection (required)"
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                              required
                            />
                            <Button 
                              variant="destructive"
                              className="w-full"
                              onClick={() => handleReject(payment.id)}
                              disabled={processing || !adminNotes.trim()}
                            >
                              {processing ? 'Processing...' : 'Confirm Rejection'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPayments;
