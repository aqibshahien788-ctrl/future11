import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ArrowLeft, Plus, ArrowDown, ArrowUp, Clock } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const WalletPage = () => {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [addAmount, setAddAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('upi');
  const [utrNumber, setUtrNumber] = useState('');
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [paymentSettings, setPaymentSettings] = useState(null);

  const token = localStorage.getItem('future11_token');

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const [txnResponse, withdrawalsResponse, paymentRequestsResponse] = await Promise.all([
        axios.get(`${API}/wallet/transactions`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API}/wallet/withdrawals`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API}/payment/payment/my-requests`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setTransactions(txnResponse.data);
      setWithdrawals(withdrawalsResponse.data);
      setPaymentRequests(paymentRequestsResponse.data);
    } catch (error) {
      console.error('Error fetching wallet data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMoney = async (e) => {
    e.preventDefault();
    const amount = parseFloat(addAmount);
    
    if (amount < 50) {
      toast({ title: "Error", description: "Minimum add amount is ₹50", variant: "destructive" });
      return;
    }

    setProcessing(true);
    try {
      await axios.post(
        `${API}/payment/payment/request-add-money`,
        {
          amount: amount,
          payment_method: selectedPaymentMethod,
          utr_number: utrNumber
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast({ 
        title: "Request Submitted!", 
        description: "Your payment request has been submitted. Money will be added once admin approves." 
      });
      setAddMoneyOpen(false);
      setAddAmount('');
      setUtrNumber('');
      await fetchWalletData();
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to submit payment request",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    
    if (amount < 100) {
      toast({ title: "Error", description: "Minimum withdrawal amount is ₹100", variant: "destructive" });
      return;
    }

    if (amount > user?.wallet_balance) {
      toast({ title: "Error", description: "Insufficient balance", variant: "destructive" });
      return;
    }

    setProcessing(true);
    try {
      await axios.post(
        `${API}/wallet/wallet/withdraw?amount=${amount}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast({ 
        title: "Withdrawal Requested!", 
        description: `₹${amount} will be transferred to your bank account in 1-3 business days`
      });
      setWithdrawOpen(false);
      setWithdrawAmount('');
      await refreshProfile();
      await fetchWalletData();
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to process withdrawal",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'credit':
        return <ArrowDown className="w-5 h-5 text-green-600" />;
      case 'debit':
        return <ArrowUp className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      success: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      failed: 'bg-red-100 text-red-700',
      processing: 'bg-blue-100 text-blue-700'
    };
    return styles[status] || styles.pending;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/matches')}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl font-bold">My Wallet</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Wallet Balance Card */}
        <Card className="mb-6 bg-gradient-to-r from-red-600 to-orange-600 text-white">
          <CardContent className="pt-6">
            <div className="text-center mb-6">
              <p className="text-sm opacity-90 mb-2">Available Balance</p>
              <p className="text-5xl font-black">₹{user?.wallet_balance?.toFixed(2) || '0.00'}</p>
            </div>
            <div className="flex gap-4">
              <Dialog open={addMoneyOpen} onOpenChange={setAddMoneyOpen}>
                <DialogTrigger asChild>
                  <Button className="flex-1 bg-white text-red-600 hover:bg-gray-100 font-bold py-6 text-lg">
                    <Plus className="w-5 h-5 mr-2" />
                    Add Money
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Money to Wallet</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddMoney} className="space-y-4">
                    <div>
                      <Label htmlFor="paymentMethod">Payment Method</Label>
                      <Select value={selectedPaymentMethod} onValueChange={setSelectedPaymentMethod}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="upi">UPI</SelectItem>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="cash">Cash Deposit</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="addAmount">Amount (₹)</Label>
                      <Input
                        id="addAmount"
                        type="number"
                        value={addAmount}
                        onChange={(e) => setAddAmount(e.target.value)}
                        placeholder="Enter amount"
                        min="50"
                        max="100000"
                      />
                      <p className="text-sm text-gray-600 mt-1">Min: ₹50 | Max: ₹1,00,000</p>
                    </div>
                    <div>
                      <Label htmlFor="utrNumber">UTR/Transaction ID (Optional)</Label>
                      <Input
                        id="utrNumber"
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder="Enter UTR or transaction reference"
                      />
                    </div>
                    <div className="bg-yellow-50 p-3 rounded text-sm">
                      <p className="text-yellow-800">
                        <strong>Note:</strong> Your request will be reviewed by admin. Money will be added to your wallet once approved.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {[100, 500, 1000, 5000].map(amt => (
                        <Button
                          key={amt}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setAddAmount(amt.toString())}
                        >
                          ₹{amt}
                        </Button>
                      ))}
                    </div>
                    <Button type="submit" className="w-full" disabled={processing}>
                      {processing ? 'Submitting...' : 'Submit Payment Request'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
                <DialogTrigger asChild>
                  <Button className="flex-1 bg-white/20 hover:bg-white/30 border-2 border-white text-white font-bold py-6 text-lg">
                    <ArrowUp className="w-5 h-5 mr-2" />
                    Withdraw
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Withdraw Money</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleWithdraw} className="space-y-4">
                    <div>
                      <Label htmlFor="withdrawAmount">Amount (₹)</Label>
                      <Input
                        id="withdrawAmount"
                        type="number"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        placeholder="Enter amount"
                        min="100"
                        max={user?.wallet_balance || 0}
                      />
                      <p className="text-sm text-gray-600 mt-1">
                        Min: ₹100 | Available: ₹{user?.wallet_balance?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                    {user?.bank_account_number ? (
                      <div className="bg-gray-50 p-3 rounded">
                        <p className="text-sm text-gray-600">Will be transferred to:</p>
                        <p className="font-semibold">****{user.bank_account_number.slice(-4)}</p>
                      </div>
                    ) : (
                      <div className="bg-yellow-50 p-3 rounded">
                        <p className="text-sm text-yellow-800">
                          Please add bank details in your profile first
                        </p>
                      </div>
                    )}
                    <Button type="submit" className="w-full" disabled={processing || !user?.bank_account_number}>
                      {processing ? 'Processing...' : 'Request Withdrawal'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-gray-600 py-8">Loading transactions...</p>
            ) : transactions.length === 0 ? (
              <p className="text-center text-gray-600 py-8">No transactions yet</p>
            ) : (
              <div className="space-y-3">
                {transactions.map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-4">
                      {getTransactionIcon(txn.type)}
                      <div>
                        <p className="font-semibold">{txn.description}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(txn.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold text-lg ${
                        txn.type === 'credit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {txn.type === 'credit' ? '+' : '-'}₹{txn.amount.toFixed(2)}
                      </p>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusBadge(txn.status)}`}>
                        {txn.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Requests */}
        {paymentRequests.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Payment Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {paymentRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">Add Money Request</p>
                      <p className="text-sm text-gray-600">
                        {request.payment_method?.toUpperCase()} • {new Date(request.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                      {request.utr_number && (
                        <p className="text-xs text-gray-500">UTR: {request.utr_number}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-blue-600">₹{request.amount.toFixed(2)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusBadge(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Withdrawal Requests */}
        {withdrawals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Withdrawal Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {withdrawals.map((withdrawal) => (
                  <div key={withdrawal.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">Withdrawal to ****{withdrawal.bank_account_number}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(withdrawal.created_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">₹{withdrawal.amount.toFixed(2)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusBadge(withdrawal.status)}`}>
                        {withdrawal.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default WalletPage;
