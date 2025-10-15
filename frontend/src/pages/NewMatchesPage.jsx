import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMatches } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Menu, Bell, Wallet, Trophy, Calendar, Award, Home, User as UserIcon, LogOut } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '../components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const NewMatchesPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const data = await getMatches();
      setMatches(data);
    } catch (error) {
      console.error('Failed to fetch matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = date - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours < 0) return 'Live';
    if (hours === 0) return `${minutes}m`;
    if (hours < 24) return `${hours}h ${minutes}m`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <div className="flex flex-col h-full">
                  {/* Profile Section */}
                  <div className="bg-gradient-to-r from-red-600 to-orange-600 p-6 text-white">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                        <Trophy className="w-8 h-8 text-red-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{user?.username || user?.name || 'User'}</h3>
                        <p className="text-sm opacity-90">{user?.phone_number}</p>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="flex-1 overflow-y-auto">
                    <div className="p-4 space-y-2">
                      <Button
                        variant="ghost"
                        className="w-full justify-start text-left font-normal"
                        onClick={() => {
                          navigate('/matches');
                          setMenuOpen(false);
                        }}
                      >
                        <Home className="w-5 h-5 mr-3" />
                        Home
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full justify-start text-left font-normal"
                        onClick={() => {
                          navigate('/my-matches');
                          setMenuOpen(false);
                        }}
                      >
                        <Trophy className="w-5 h-5 mr-3" />
                        My Matches
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full justify-start text-left font-normal"
                        onClick={() => {
                          navigate('/wallet');
                          setMenuOpen(false);
                        }}
                      >
                        <Wallet className="w-5 h-5 mr-3" />
                        My Balance
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full justify-start text-left font-normal"
                        onClick={() => {
                          navigate('/profile');
                          setMenuOpen(false);
                        }}
                      >
                        <UserIcon className="w-5 h-5 mr-3" />
                        My Profile
                      </Button>
                      
                      {user?.is_admin && (
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-left font-normal text-red-600"
                          onClick={() => {
                            navigate('/admin');
                            setMenuOpen(false);
                          }}
                        >
                          <Award className="w-5 h-5 mr-3" />
                          Admin Panel
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Logout */}
                  <div className="border-t p-4">
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-left font-normal text-red-600"
                      onClick={() => {
                        logout();
                        navigate('/login');
                      }}
                    >
                      <LogOut className="w-5 h-5 mr-3" />
                      Logout
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2">
              <Trophy className="w-6 h-6 text-red-600" />
              <h1 className="text-xl font-black text-red-600">FUTURE11</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="bg-green-50 hover:bg-green-100 text-green-700 font-semibold"
              onClick={() => navigate('/wallet')}
            >
              <Wallet className="w-4 h-4 mr-1" />
              ₹{user?.wallet_balance?.toFixed(0) || '0'}
            </Button>
            <Button variant="ghost" size="icon">
              <Bell className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Matches Content */}
      <main className="pb-20">
        <div className="bg-white px-4 py-3 shadow-sm">
          <Tabs defaultValue="cricket" className="w-full">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-auto p-0">
              <TabsTrigger 
                value="cricket" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3 font-semibold"
              >
                Cricket
              </TabsTrigger>
              <TabsTrigger 
                value="football" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3 font-semibold"
              >
                Football
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading matches...</p>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No matches available</p>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {matches.map((match) => (
              <Card key={match.id} className="overflow-hidden border-0 shadow-md">
                <CardContent className="p-0">
                  {/* Match Header */}
                  <div className="bg-gray-800 text-white px-4 py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm font-semibold">{match.matchType}</span>
                    </div>
                    <span className="text-xs">{formatTime(match.startTime)}</span>
                  </div>

                  {/* Teams */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                          {match.team1Short}
                        </div>
                        <span className="font-bold text-lg">{match.team1}</span>
                      </div>
                      <span className="text-gray-400 font-bold">VS</span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-lg">{match.team2}</span>
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                          {match.team2Short}
                        </div>
                      </div>
                    </div>

                    {/* Contest Info */}
                    <div className="bg-gray-50 rounded-lg p-3 mb-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Prize Pool</span>
                        <span className="font-bold text-green-600">₹10 Lakhs</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-1">
                        <span className="text-gray-600">Entry</span>
                        <span className="font-bold">₹49</span>
                      </div>
                    </div>

                    <Button
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-6"
                      onClick={() => navigate(`/match/${match.id}`)}
                    >
                      JOIN CONTEST
                    </Button>
                    >
                      JOIN CONTEST
                    </Button>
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

export default NewMatchesPage;
