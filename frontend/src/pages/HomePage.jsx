import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Trophy, Users, Target, Award, Play } from 'lucide-react';

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/matches');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 via-red-500 to-orange-500">
      {/* Diagonal Stripes Pattern */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.1) 35px, rgba(255,255,255,.1) 70px)'
      }} />
      
      {/* Header */}
      <header className="relative z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-red-600" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">FUTURE11</h1>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              onClick={() => navigate('/login')}
              variant="outline"
              className="bg-white text-red-600 hover:bg-gray-100 font-bold px-6 py-2 rounded-lg border-2 border-white"
            >
              LOGIN
            </Button>
            <Button 
              onClick={() => navigate('/register')}
              className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-2 rounded-lg"
            >
              REGISTER
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-block bg-white px-8 py-4 rounded-2xl shadow-2xl transform -rotate-1 mb-8">
            <h2 className="text-5xl md:text-6xl font-black text-gray-900">
              PLAY FREE CONTESTS
            </h2>
            <p className="text-3xl md:text-4xl font-black text-red-600 italic mt-2">
              WIN EXCITING PRIZES!
            </p>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-4">
            <div className="bg-white rounded-xl px-6 py-3 shadow-lg">
              <p className="text-sm text-gray-600 font-semibold">DOWNLOAD THE OFFICIAL</p>
              <p className="text-xl font-black text-red-600">FUTURE11 APP</p>
            </div>
            <div className="flex gap-3">
              <Button className="bg-black text-white hover:bg-gray-800 px-6 py-6 rounded-lg">
                <Play className="w-5 h-5 mr-2" />
                Google Play
              </Button>
              <Button className="bg-black text-white hover:bg-gray-800 px-6 py-6 rounded-lg">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                App Store
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How to Play Section */}
      <section className="relative z-10 px-6 py-16 bg-gradient-to-b from-transparent to-white">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-4xl font-black text-center mb-12 text-gray-900">
            Play Online Fantasy Sports Games on the <span className="text-red-600">Future11</span> App
          </h3>
          <p className="text-center text-gray-600 mb-16 text-lg">
            Pick your favourite matches, create your team, join FREE leagues, and win exciting prizes daily on Future11
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <CardContent className="pt-12 pb-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
                  <span className="text-5xl font-black text-red-600">1</span>
                </div>
                <h4 className="text-2xl font-bold mb-3 text-gray-900">Select a Match</h4>
                <p className="text-gray-600">Choose an upcoming match that you want to play</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <CardContent className="pt-12 pb-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
                  <span className="text-5xl font-black text-red-600">2</span>
                </div>
                <h4 className="text-2xl font-bold mb-3 text-gray-900">Create Team</h4>
                <p className="text-gray-600">Use your skills to pick the right players</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <CardContent className="pt-12 pb-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
                  <span className="text-5xl font-black text-red-600">3</span>
                </div>
                <h4 className="text-2xl font-bold mb-3 text-gray-900">Join League</h4>
                <p className="text-gray-600">Choose a league and start competing to win</p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-16 text-center">
            <Button 
              onClick={() => navigate('/matches')}
              size="lg"
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-12 py-6 text-xl rounded-xl shadow-lg"
            >
              START PLAYING NOW
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 px-6 py-16 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl p-8 shadow-lg">
            <h3 className="text-3xl font-black text-center mb-8 text-gray-900">
              India's Biggest Sports Platform
            </h3>
            <div className="flex justify-center items-center gap-2 text-xl">
              <span className="text-gray-600">App Rating:</span>
              <div className="flex text-yellow-500">
                {[...Array(5)].map((_, i) => (
                  <span key={i}>⭐</span>
                ))}
              </div>
              <span className="font-bold text-gray-900">4.5</span>
              <span className="text-gray-500">| 40 Lakh+ ratings</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-gray-900 text-white px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center space-x-2 mb-8">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-red-600" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">FUTURE11</h1>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Helpdesk</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community Guidelines</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms & Conditions</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Corporate Office Address</h4>
              <p className="text-gray-400 text-sm">
                Future11 Sports Pvt. Ltd.<br />
                Tech Park, Mumbai 400001
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
