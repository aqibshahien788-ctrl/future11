import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMatch, getContests } from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ArrowLeft, Trophy, Users, TrendingUp, Info } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';

const ContestListPage = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [matchId]);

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

  const handleJoinContest = (contestId) => {
    // First create team, then join contest
    navigate(`/match/${matchId}/create-team?contestId=${contestId}`);
  };

  const getContestBadge = (type) => {
    const badges = {
      practice: { label: 'PRACTICE', color: 'bg-green-100 text-green-700' },
      mega: { label: 'MEGA', color: 'bg-purple-100 text-purple-700' },
      h2h: { label: 'HEAD TO HEAD', color: 'bg-blue-100 text-blue-700' },
      wta: { label: 'WINNER TAKES ALL', color: 'bg-orange-100 text-orange-700' }
    };
    return badges[type] || badges.practice;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Loading contests...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/matches')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {match?.team1Short}
                </div>
                <span className="font-bold">vs</span>
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {match?.team2Short}
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-1">{match?.matchType} • {match?.venue}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b sticky top-[72px] z-40">
        <Tabs defaultValue="contests" className="w-full">
          <TabsList className="w-full justify-start bg-transparent border-b-0 h-auto p-0">
            <TabsTrigger 
              value="contests" 
              className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3 font-semibold"
            >
              Contests
            </TabsTrigger>
            <TabsTrigger 
              value="my-teams" 
              className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3 font-semibold"
            >
              My Teams (0)
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Contests List */}
      <main className="p-4 pb-20">
        {contests.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No contests available for this match</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {contests.map((contest) => {
              const badge = getContestBadge(contest.type);
              const spotsFilledPercent = ((contest.spots - contest.spotsLeft) / contest.spots) * 100;
              
              return (
                <Card key={contest.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    {/* Contest Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-lg">{contest.name}</h3>
                          <Badge className={badge.color}>{badge.label}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>Prize Pool</span>
                          <span className="font-bold text-green-600 text-lg">
                            {contest.prizePool === 0 ? 'Practice' : `₹${contest.prizePool.toLocaleString()}`}
                          </span>
                        </div>
                      </div>
                      <Button 
                        className="bg-green-600 hover:bg-green-700 text-white font-bold px-6"
                        onClick={() => handleJoinContest(contest.id)}
                      >
                        {contest.entry === 0 ? 'JOIN FREE' : `₹${contest.entry}`}
                      </Button>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>{contest.spotsLeft.toLocaleString()} spots left</span>
                        <span>{contest.spots.toLocaleString()} spots</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div 
                          className="bg-red-600 h-1.5 rounded-full transition-all"
                          style={{ width: `${spotsFilledPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Contest Details */}
                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center gap-1 text-sm">
                        <Trophy className="w-4 h-4 text-gray-600" />
                        <span className="text-gray-600">₹{contest.firstPrize === 0 ? 'Practice' : contest.firstPrize.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Users className="w-4 h-4 text-gray-600" />
                        <span className="text-gray-600">{contest.winners.toLocaleString()} Winners</span>
                      </div>
                      <Button variant="ghost" size="sm" className="text-xs">
                        <Info className="w-3 h-3 mr-1" />
                        Details
                      </Button>
                    </div>

                    {/* Additional Info */}
                    {contest.type === 'mega' && spotsFilledPercent > 70 && (
                      <div className="mt-2 bg-orange-50 text-orange-700 text-xs px-3 py-2 rounded">
                        🔥 Filling Fast! Only {contest.spotsLeft.toLocaleString()} spots left
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default ContestListPage;
