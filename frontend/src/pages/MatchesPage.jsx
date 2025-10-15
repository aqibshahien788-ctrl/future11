import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMatches } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Trophy, ChevronRight, Clock, MapPin } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const MatchesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedSport, setSelectedSport] = useState('cricket');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchMatches();
  }, []);

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getTimeUntil = (dateString) => {
    const now = new Date();
    const matchTime = new Date(dateString);
    const diff = matchTime - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    return `${hours}h left`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-black text-red-600 tracking-tight">FUTURE11</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" className="font-semibold">My Contests</Button>
              <Button 
                variant="ghost" 
                className="font-semibold"
                onClick={() => navigate('/wallet')}
              >
                Wallet: ₹{user?.wallet_balance?.toFixed(2) || '0.00'}
              </Button>
              <div 
                className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center cursor-pointer hover:bg-red-200 transition-colors"
                onClick={() => navigate('/profile')}
              >
                <span className="text-red-600 font-bold">{user?.name?.charAt(0) || 'U'}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Sports Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <Tabs defaultValue="cricket" className="w-full">
            <TabsList className="w-full justify-start border-b-0 bg-transparent h-auto p-0">
              <TabsTrigger 
                value="cricket" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-4 font-semibold"
              >
                Cricket
              </TabsTrigger>
              <TabsTrigger 
                value="football" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-4 font-semibold"
              >
                Football
              </TabsTrigger>
              <TabsTrigger 
                value="basketball" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-4 font-semibold"
              >
                Basketball
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Matches List */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Upcoming Matches</h2>
          <p className="text-gray-600 mt-1">Select a match to create your team</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading matches...</p>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No upcoming matches available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((match) => (
            <Card 
              key={match.id} 
              className="hover:shadow-lg transition-all duration-200 cursor-pointer border-2 hover:border-red-200"
              onClick={() => navigate(`/match/${match.id}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                        {match.matchType}
                      </span>
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-1" />
                        {getTimeUntil(match.startTime)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mb-2 shadow-md">
                            <span className="text-white font-black text-xl">{match.team1Short}</span>
                          </div>
                          <p className="font-bold text-gray-900">{match.team1}</p>
                        </div>

                        <div className="text-center px-4">
                          <p className="text-2xl font-black text-gray-400">VS</p>
                        </div>

                        <div className="text-center">
                          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mb-2 shadow-md">
                            <span className="text-white font-black text-xl">{match.team2Short}</span>
                          </div>
                          <p className="font-bold text-gray-900">{match.team2}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center text-sm text-gray-600 gap-4">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {match.venue}
                      </div>
                      <div>
                        {formatTime(match.startTime)}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Spots Left</p>
                        <p className="font-bold text-red-600">{match.spotsLeft.toLocaleString()} of {match.totalSpots.toLocaleString()}</p>
                      </div>
                      <Button className="bg-red-600 hover:bg-red-700 text-white font-bold px-6">
                        Create Team
                        <ChevronRight className="w-5 h-5 ml-1" />
                      </Button>
                    </div>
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

export default MatchesPage;
