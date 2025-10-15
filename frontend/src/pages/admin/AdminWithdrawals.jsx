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

const AdminWithdrawals = () => {
  const navigate = useNavigate();
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  const token = localStorage.getItem('future11_token');

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/admin/withdrawals/pending`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWithdrawals(response.data);
    } catch (error) {
      toast({ 
        title: "Error", 
        description: "Failed to fetch withdrawals",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (withdrawalId) => {
    setProcessing(true);
    try {
      await axios.put(
        `${API}/admin/withdrawals/${withdrawalId}/approve`,
        null,
        {
          params: { admin_notes: adminNotes },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      toast({ title: "Success", description: "Withdrawal approved successfully" });
      setAdminNotes('');
      setSelectedWithdrawal(null);
      await fetchWithdrawals();
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to approve withdrawal",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (withdrawalId) => {
    if (!adminNotes.trim()) {
      toast({ title: "Error", description: "Please provide a reason for rejection", variant: "destructive" });
      return;
    }

    setProcessing(true);
    try {
      await axios.put(
        `${API}/admin/withdrawals/${withdrawalId}/reject`,
        null,
        {
          params: { admin_notes: adminNotes },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      toast({ title: "Success", description: "Withdrawal rejected and amount refunded" });
      setAdminNotes('');
      setSelectedWithdrawal(null);
      await fetchWithdrawals();
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to reject withdrawal",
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
            <h1 className="text-2xl font-bold">Pending Withdrawals</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <p className="text-center text-gray-600">Loading withdrawals...</p>
        ) : withdrawals.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-600">No pending withdrawals</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {withdrawals.map((withdrawal) => (
              <Card key={withdrawal.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <p className="font-bold text-xl">₹{withdrawal.amount.toFixed(2)}</p>
                        <Badge>{withdrawal.status}</Badge>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p><span className="font-semibold">User:</span> {withdrawal.user_name || 'N/A'} ({withdrawal.user_phone})</p>
                        <p><span className="font-semibold">Account:</span> {withdrawal.bank_account_number}</p>
                        <p><span className="font-semibold">IFSC:</span> {withdrawal.bank_ifsc_code}</p>
                        <p><span className="font-semibold">Holder:</span> {withdrawal.account_holder_name}</p>
                        <p><span className="font-semibold">Requested:</span> {new Date(withdrawal.created_at).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => setSelectedWithdrawal(withdrawal)}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Approve Withdrawal</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p>Amount: <span className="font-bold">₹{withdrawal.amount}</span></p>
                            <p>User: {withdrawal.user_name} ({withdrawal.user_phone})</p>
                            <Textarea
                              placeholder="Admin notes (optional)"
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                            />
                            <Button 
                              className="w-full bg-green-600 hover:bg-green-700"
                              onClick={() => handleApprove(withdrawal.id)}
                              disabled={processing}
                            >
                              {processing ? 'Processing...' : 'Confirm Approval'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="destructive"
                            onClick={() => setSelectedWithdrawal(withdrawal)}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Reject Withdrawal</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p className="text-sm text-gray-600">Amount will be refunded to user's wallet</p>
                            <Textarea
                              placeholder="Reason for rejection (required)"
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                              required
                            />
                            <Button 
                              variant="destructive"
                              className="w-full"
                              onClick={() => handleReject(withdrawal.id)}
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

export default AdminWithdrawals;
