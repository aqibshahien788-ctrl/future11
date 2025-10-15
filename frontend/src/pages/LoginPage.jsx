import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Trophy, Phone, KeyRound } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const LoginPage = () => {
  const navigate = useNavigate();
  const { sendOTP, verifyOTP, updateProfile } = useAuth();
  
  const [step, setStep] = useState(1); // 1: phone, 2: OTP, 3: username
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpData, setOtpData] = useState(null);
  const [isNewUser, setIsNewUser] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (phoneNumber.length !== 10) {
      toast({ title: "Invalid Phone", description: "Please enter a valid 10-digit phone number" });
      return;
    }

    setLoading(true);
    try {
      const result = await sendOTP(phoneNumber);
      setOtpData(result);
      setStep(2);
      toast({ 
        title: "OTP Sent", 
        description: `OTP: ${result.otp} (For testing only)` 
      });
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.detail || "Failed to send OTP",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      toast({ title: "Invalid OTP", description: "Please enter a valid 6-digit OTP" });
      return;
    }

    setLoading(true);
    try {
      const result = await verifyOTP(phoneNumber, otp);
      
      // Check if user has username, if not ask for it
      if (!result.user.username) {
        setIsNewUser(true);
        setStep(3); // Go to username step
        toast({ title: "Welcome!", description: "Please set your username to continue" });
      } else {
        toast({ title: "Login Successful", description: "Welcome back to Future11!" });
        navigate('/matches');
      }
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.detail || "Invalid OTP",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSetUsername = async (e) => {
    e.preventDefault();
    
    if (username.length < 3) {
      toast({ title: "Invalid Username", description: "Username must be at least 3 characters" });
      return;
    }

    setLoading(true);
    try {
      await updateProfile({ username });
      toast({ title: "Profile Updated!", description: "Welcome to Future11!" });
      navigate('/matches');
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.detail || "Failed to update username",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 via-red-500 to-orange-500 flex items-center justify-center px-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.1) 35px, rgba(255,255,255,.1) 70px)'
      }} />

      <Card className="w-full max-w-md relative z-10">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-red-600 rounded-xl flex items-center justify-center">
              <Trophy className="w-10 h-10 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-black text-gray-900">FUTURE11</CardTitle>
          <p className="text-gray-600 mt-2">
            {step === 1 ? 'Login or Sign up to continue' : 
             step === 2 ? 'Enter OTP to verify' : 
             'Set up your profile'}
          </p>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative mt-2">
                  <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="Enter 10-digit mobile number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="pl-10"
                    maxLength={10}
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-6 text-lg"
                disabled={loading || phoneNumber.length !== 10}
              >
                {loading ? 'Sending...' : 'Send OTP'}
              </Button>
            </form>
          ) : step === 2 ? (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div>
                <Label htmlFor="otp">Enter OTP</Label>
                <div className="relative mt-2">
                  <KeyRound className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="pl-10 text-2xl tracking-widest text-center font-bold"
                    maxLength={6}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Sent to +91 {phoneNumber}
                </p>
              </div>
              <Button 
                type="submit" 
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-6 text-lg"
                disabled={loading || otp.length !== 6}
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </Button>
              <Button 
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setStep(1);
                  setOtp('');
                }}
              >
                Change Phone Number
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSetUsername} className="space-y-4">
              <div>
                <Label htmlFor="username">Choose Username</Label>
                <div className="relative mt-2">
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="text-lg"
                    minLength={3}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Username must be at least 3 characters
                </p>
              </div>
              <Button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 text-lg"
                disabled={loading || username.length < 3}
              >
                {loading ? 'Setting up...' : 'Complete Setup'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;
