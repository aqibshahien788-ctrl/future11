import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMatch, getContests, joinContest, getUserId } from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Trophy, Users, ArrowLeft, TrendingUp } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const ContestsPage = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [matchData, contestsData] = await Promise.all([
          getMatch(matchId),
          getContests(matchId)
        ]);
        setMatch(matchData);
        setContests(contestsData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [matchId]);

  const handleJoinContest = async (contest) => {
    try {
      const teamId = localStorage.getItem('current_team_id');
      
      if (!teamId) {
        toast({ 
          title: "No Team Found", 
          description: "Please create a team first",
          variant: "destructive"
        });
        navigate(`/match/${matchId}`);
        return;
      }

      const entryData = {
        user_id: getUserId(),
        contest_id: contest.id,
        team_id: teamId,
        match_id: matchId
      };

      await joinContest(entryData);
      
      toast({ 
        title: "Contest Joined!", 
        description: `You have successfully joined ${contest.name}` 
      });

      // Refresh contests to update spots
      const updatedContests = await getContests(matchId);
      setContests(updatedContests);
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to join contest",
        variant: "destructive"
      });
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
              <div>
                <h1 className="text-xl font-bold">{match?.team1} vs {match?.team2}</h1>
                <p className="text-sm text-gray-600">Select a contest to join</p>
              </div>
            </div>
            <Button 
              onClick={() => navigate(`/match/${matchId}`)}
              variant="outline"
              className="font-semibold"
            >
              Edit Team
            </Button>
          </div>
        </div>
      </header>

      {/* Contests List */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Available Contests</h2>
          <p className="text-gray-600 mt-1">Join contests and compete with other players</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading contests...</p>
          </div>
        ) : contests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No contests available for this match</p>
          </div>
        ) : (
          <div className="space-y-4">
            {contests.map((contest) => (
            <Card key={contest.id} className="hover:shadow-lg transition-all duration-200 border-2">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{contest.name}</h3>
                      {contest.type === 'practice' && (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                          FREE
                        </span>
                      )}
                      {contest.type === 'mega' && (
                        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold">
                          MEGA
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">Prize Pool</p>
                    <p className="text-2xl font-black text-red-600">
                      {contest.prizePool === 0 ? 'FREE' : `₹${contest.prizePool.toLocaleString()}`}
                    </p>
                  </div>
                  <Button 
                    onClick={() => handleJoinContest(contest)}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold px-8 py-6 text-lg"
                  >
                    {contest.entry === 0 ? 'JOIN FREE' : `₹${contest.entry}`}
                  </Button>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">{contest.spotsLeft.toLocaleString()} spots left</span>
                    <span className="text-gray-600">{contest.spots.toLocaleString()} spots</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${((contest.spots - contest.spotsLeft) / contest.spots) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Contest Details */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Trophy className="w-4 h-4 text-gray-600 mr-1" />
                      <p className="text-xs text-gray-600">First Prize</p>
                    </div>
                    <p className="font-bold text-gray-900">
                      {contest.firstPrize === 0 ? 'Practice' : `₹${contest.firstPrize.toLocaleString()}`}
                    </p>
                  </div>
                  <div className="text-center border-x">
                    <div className="flex items-center justify-center mb-1">
                      <Users className="w-4 h-4 text-gray-600 mr-1" />
                      <p className="text-xs text-gray-600">Winners</p>
                    </div>
                    <p className="font-bold text-gray-900">{contest.winners.toLocaleString()}</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <TrendingUp className="w-4 h-4 text-gray-600 mr-1" />
                      <p className="text-xs text-gray-600">Entry</p>
                    </div>
                    <p className="font-bold text-gray-900">
                      {contest.entry === 0 ? 'FREE' : `₹${contest.entry}`}
                    </p>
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

export default ContestsPage;
