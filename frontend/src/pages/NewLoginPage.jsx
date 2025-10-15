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
  const { sendOTP, verifyOTP } = useAuth();
  
  const [step, setStep] = useState(1); // 1: phone, 2: OTP
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [ageVerified, setAgeVerified] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (!ageVerified) {
      toast({ 
        title: "Age Verification Required", 
        description: "You must be 18 years or older to continue",
        variant: "destructive"
      });
      return;
    }
    
    if (phoneNumber.length !== 10) {
      toast({ title: "Invalid Phone", description: "Please enter a valid 10-digit phone number" });
      return;
    }

    setLoading(true);
    try {
      const result = await sendOTP(phoneNumber);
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
      
      // Check if user has username
      if (!result.user.username) {
        toast({ 
          title: "Account Incomplete", 
          description: "Please complete your registration first",
          variant: "destructive"
        });
        setTimeout(() => navigate('/register'), 1500);
        return;
      }
      
      toast({ title: "Login Successful", description: `Welcome back, ${result.user.username}!` });
      navigate('/matches');
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.detail || "Invalid OTP. Please try again.",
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
            {step === 1 ? 'Login to your account' : 'Enter OTP to continue'}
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
              
              {/* Age Verification Checkbox */}
              <div className="flex items-start space-x-3 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <input
                  type="checkbox"
                  id="ageVerify"
                  checked={ageVerified}
                  onChange={(e) => setAgeVerified(e.target.checked)}
                  className="mt-1 w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <label htmlFor="ageVerify" className="text-sm text-gray-700 cursor-pointer">
                  <span className="font-semibold text-red-600">I confirm that I am 18 years or older</span>
                  <p className="text-xs text-gray-600 mt-1">
                    Users below 18 years are not allowed to play fantasy sports involving real money.
                  </p>
                </label>
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-6 text-lg"
                disabled={loading || phoneNumber.length !== 10 || !ageVerified}
              >
                {loading ? 'Sending...' : 'Send OTP'}
              </Button>
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  New to Future11?{' '}
                  <Button 
                    type="button"
                    variant="link" 
                    className="text-red-600 font-semibold p-0"
                    onClick={() => navigate('/register')}
                  >
                    Register here
                  </Button>
                </p>
              </div>
            </form>
          ) : (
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
                {loading ? 'Verifying...' : 'Login'}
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
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;
