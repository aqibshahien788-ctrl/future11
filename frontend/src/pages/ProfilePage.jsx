import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Trophy, ArrowLeft, User, Mail, CreditCard, Building2 } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, updateProfile, logout, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [personalInfo, setPersonalInfo] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const [bankDetails, setBankDetails] = useState({
    bank_account_number: user?.bank_account_number || '',
    bank_ifsc_code: user?.bank_ifsc_code || '',
    bank_account_holder_name: user?.bank_account_holder_name || '',
    upi_id: user?.upi_id || ''
  });

  const [kycDetails, setKycDetails] = useState({
    pan_number: user?.pan_number || '',
    aadhar_number: user?.aadhar_number || ''
  });

  const handleUpdatePersonal = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(personalInfo);
      await refreshProfile();
      toast({ title: "Success", description: "Personal information updated successfully" });
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.detail || "Failed to update profile",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBank = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(bankDetails);
      await refreshProfile();
      toast({ title: "Success", description: "Bank details updated successfully" });
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.detail || "Failed to update bank details",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateKYC = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(kycDetails);
      await refreshProfile();
      toast({ title: "Success", description: "KYC details updated successfully" });
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.detail || "Failed to update KYC details",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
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
              <h1 className="text-xl font-bold">My Profile</h1>
            </div>
            <Button variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Profile Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Wallet Card */}
        <Card className="mb-6 bg-gradient-to-r from-red-600 to-orange-600 text-white">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm opacity-90">Wallet Balance</p>
                <p className="text-4xl font-black">₹{user?.wallet_balance?.toFixed(2) || '0.00'}</p>
              </div>
              <Button className="bg-white text-red-600 hover:bg-gray-100 font-bold">
                Add Money
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Profile Details */}
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personal">Personal</TabsTrigger>
            <TabsTrigger value="bank">Bank Details</TabsTrigger>
            <TabsTrigger value="kyc">KYC</TabsTrigger>
          </TabsList>

          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdatePersonal} className="space-y-4">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={user?.phone_number || ''}
                      disabled
                      className="bg-gray-100"
                    />
                  </div>
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={personalInfo.name}
                      onChange={(e) => setPersonalInfo({...personalInfo, name: e.target.value})}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={personalInfo.email}
                      onChange={(e) => setPersonalInfo({...personalInfo, email: e.target.value})}
                      placeholder="Enter your email"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Personal Info'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bank">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Bank Details for Withdrawal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateBank} className="space-y-4">
                  <div>
                    <Label htmlFor="accountHolder">Account Holder Name</Label>
                    <Input
                      id="accountHolder"
                      value={bankDetails.bank_account_holder_name}
                      onChange={(e) => setBankDetails({...bankDetails, bank_account_holder_name: e.target.value})}
                      placeholder="Enter account holder name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="accountNumber">Account Number</Label>
                    <Input
                      id="accountNumber"
                      value={bankDetails.bank_account_number}
                      onChange={(e) => setBankDetails({...bankDetails, bank_account_number: e.target.value})}
                      placeholder="Enter bank account number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ifsc">IFSC Code</Label>
                    <Input
                      id="ifsc"
                      value={bankDetails.bank_ifsc_code}
                      onChange={(e) => setBankDetails({...bankDetails, bank_ifsc_code: e.target.value.toUpperCase()})}
                      placeholder="Enter IFSC code"
                    />
                  </div>
                  <div>
                    <Label htmlFor="upi">UPI ID (Optional)</Label>
                    <Input
                      id="upi"
                      value={bankDetails.upi_id}
                      onChange={(e) => setBankDetails({...bankDetails, upi_id: e.target.value})}
                      placeholder="yourname@upi"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Bank Details'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="kyc">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  KYC Verification
                  {user?.is_kyc_verified && (
                    <span className="ml-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                      Verified
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateKYC} className="space-y-4">
                  <div>
                    <Label htmlFor="pan">PAN Number</Label>
                    <Input
                      id="pan"
                      value={kycDetails.pan_number}
                      onChange={(e) => setKycDetails({...kycDetails, pan_number: e.target.value.toUpperCase()})}
                      placeholder="ABCDE1234F"
                      maxLength={10}
                    />
                  </div>
                  <div>
                    <Label htmlFor="aadhar">Aadhar Number (Last 4 digits)</Label>
                    <Input
                      id="aadhar"
                      value={kycDetails.aadhar_number}
                      onChange={(e) => setKycDetails({...kycDetails, aadhar_number: e.target.value.replace(/\D/g, '').slice(0, 4)})}
                      placeholder="XXXX"
                      maxLength={4}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Updating...' : 'Update KYC Details'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default ProfilePage;
