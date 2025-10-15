import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { ArrowLeft, Save } from 'lucide-react';
import axios from 'axios';
import { toast } from '../../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminPaymentSettings = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [settings, setSettings] = useState({
    upi_id: '',
    qr_code_url: '',
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    account_holder_name: '',
    payment_instructions: ''
  });

  const token = localStorage.getItem('future11_token');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/admin/payment-settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSettings({
        upi_id: response.data.upi_id || '',
        qr_code_url: response.data.qr_code_url || '',
        bank_name: response.data.bank_name || '',
        account_number: response.data.account_number || '',
        ifsc_code: response.data.ifsc_code || '',
        account_holder_name: response.data.account_holder_name || '',
        payment_instructions: response.data.payment_instructions || ''
      });
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      await axios.put(
        `${API}/admin/payment-settings`,
        settings,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast({ title: "Success", description: "Payment settings updated successfully" });
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to update settings",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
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
            <h1 className="text-2xl font-bold">Payment Settings</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {loading ? (
          <p className="text-center text-gray-600">Loading...</p>
        ) : (
          <form onSubmit={handleSave}>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>UPI Payment Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input
                    id="upiId"
                    value={settings.upi_id}
                    onChange={(e) => setSettings({...settings, upi_id: e.target.value})}
                    placeholder="yourname@paytm"
                  />
                </div>
                <div>
                  <Label htmlFor="qrCode">QR Code Image URL</Label>
                  <Input
                    id="qrCode"
                    value={settings.qr_code_url}
                    onChange={(e) => setSettings({...settings, qr_code_url: e.target.value})}
                    placeholder="https://example.com/qr-code.jpg"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    Upload your QR code to any image hosting service and paste the URL here
                  </p>
                  {settings.qr_code_url && (
                    <div className="mt-2">
                      <p className="text-sm font-semibold mb-2">Preview:</p>
                      <img 
                        src={settings.qr_code_url} 
                        alt="QR Code" 
                        className="w-48 h-48 border rounded"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Bank Account Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    value={settings.bank_name}
                    onChange={(e) => setSettings({...settings, bank_name: e.target.value})}
                    placeholder="State Bank of India"
                  />
                </div>
                <div>
                  <Label htmlFor="accountHolder">Account Holder Name</Label>
                  <Input
                    id="accountHolder"
                    value={settings.account_holder_name}
                    onChange={(e) => setSettings({...settings, account_holder_name: e.target.value})}
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    value={settings.account_number}
                    onChange={(e) => setSettings({...settings, account_number: e.target.value})}
                    placeholder="1234567890"
                  />
                </div>
                <div>
                  <Label htmlFor="ifsc">IFSC Code</Label>
                  <Input
                    id="ifsc"
                    value={settings.ifsc_code}
                    onChange={(e) => setSettings({...settings, ifsc_code: e.target.value.toUpperCase()})}
                    placeholder="SBIN0001234"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Payment Instructions</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={settings.payment_instructions}
                  onChange={(e) => setSettings({...settings, payment_instructions: e.target.value})}
                  placeholder="Enter instructions for users on how to make payment..."
                  rows={5}
                />
                <p className="text-xs text-gray-600 mt-1">
                  These instructions will be shown to users when they want to add money
                </p>
              </CardContent>
            </Card>

            <Button 
              type="submit" 
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={saving}
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : 'Save Payment Settings'}
            </Button>
          </form>
        )}
      </main>
    </div>
  );
};

export default AdminPaymentSettings;
