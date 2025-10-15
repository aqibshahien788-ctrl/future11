import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMatch, getPlayers, createTeam, getUserId } from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Trophy, ArrowLeft, Check, Plus, Info } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const CreateTeamPage = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [captain, setCaptain] = useState(null);
  const [viceCaptain, setViceCaptain] = useState(null);
  const [selectedRole, setSelectedRole] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [matchData, playersData] = await Promise.all([
          getMatch(matchId),
          getPlayers(matchId)
        ]);
        setMatch(matchData);
        setPlayers(playersData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast({ 
          title: "Error", 
          description: "Failed to load match data",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [matchId]);

  const maxPlayers = 11;
  const maxCredits = 100;

  const usedCredits = useMemo(() => {
    return selectedPlayers.reduce((sum, playerId) => {
      const player = players.find(p => p.id === playerId);
      return sum + (player?.credits || 0);
    }, 0);
  }, [selectedPlayers, players]);

  const remainingCredits = maxCredits - usedCredits;

  const filteredPlayers = useMemo(() => {
    if (selectedRole === 'all') return players;
    return players.filter(p => p.role === selectedRole);
  }, [selectedRole, players]);

  const playerCounts = useMemo(() => {
    const counts = { 'Batsman': 0, 'Bowler': 0, 'All-Rounder': 0, 'Wicket-Keeper': 0 };
    selectedPlayers.forEach(playerId => {
      const player = players.find(p => p.id === playerId);
      if (player) counts[player.role]++;
    });
    return counts;
  }, [selectedPlayers, players]);

  const togglePlayer = (playerId) => {
    if (selectedPlayers.includes(playerId)) {
      setSelectedPlayers(selectedPlayers.filter(id => id !== playerId));
      if (captain === playerId) setCaptain(null);
      if (viceCaptain === playerId) setViceCaptain(null);
    } else {
      if (selectedPlayers.length >= maxPlayers) {
        toast({ title: "Maximum players reached", description: "You can only select 11 players" });
        return;
      }
      const player = players.find(p => p.id === playerId);
      if (usedCredits + player.credits > maxCredits) {
        toast({ title: "Not enough credits", description: "This player exceeds your credit limit" });
        return;
      }
      setSelectedPlayers([...selectedPlayers, playerId]);
    }
  };

  const handleSaveTeam = async () => {
    if (selectedPlayers.length !== 11) {
      toast({ title: "Incomplete team", description: "Please select exactly 11 players" });
      return;
    }
    if (!captain || !viceCaptain) {
      toast({ title: "Select Captain", description: "Please select captain and vice-captain" });
      return;
    }

    try {
      const teamData = {
        user_id: getUserId(),
        match_id: matchId,
        team_name: "My Team",
        selected_players: selectedPlayers,
        captain_id: captain,
        vice_captain_id: viceCaptain,
        total_credits_used: usedCredits
      };

      const result = await createTeam(teamData);
      toast({ title: "Team Saved!", description: "Your team has been created successfully" });
      
      // Store team ID in localStorage for contest joining
      localStorage.setItem('current_team_id', result.teamId);
      
      setTimeout(() => navigate(`/contests/${matchId}`), 1500);
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.detail || "Failed to save team",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {loading ? (
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-600">Loading...</p>
        </div>
      ) : !match ? (
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-600">Match not found</p>
        </div>
      ) : (
        <>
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
                    <p className="text-sm text-gray-600">{match?.matchType} • {match?.venue}</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

      {/* Team Stats Bar */}
      <div className="bg-white border-b sticky top-[72px] z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-8">
              <div>
                <p className="text-xs text-gray-600">Players</p>
                <p className="font-bold text-lg">{selectedPlayers.length}/{maxPlayers}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Credits Left</p>
                <p className={`font-bold text-lg ${remainingCredits < 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {remainingCredits.toFixed(1)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600">WK: {playerCounts['Wicket-Keeper']}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">BAT: {playerCounts['Batsman']}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">AR: {playerCounts['All-Rounder']}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">BOWL: {playerCounts['Bowler']}</p>
              </div>
            </div>
            <Button 
              onClick={handleSaveTeam}
              disabled={selectedPlayers.length !== 11 || !captain || !viceCaptain}
              className="bg-green-600 hover:bg-green-700 text-white font-bold px-8"
            >
              Save Team & Continue
            </Button>
          </div>
        </div>
      </div>

      {/* Role Filter Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <Tabs value={selectedRole} onValueChange={setSelectedRole} className="w-full">
            <TabsList className="w-full justify-start border-b-0 bg-transparent h-auto p-0">
              <TabsTrigger value="all" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3">All</TabsTrigger>
              <TabsTrigger value="Wicket-Keeper" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3">WK</TabsTrigger>
              <TabsTrigger value="Batsman" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3">BAT</TabsTrigger>
              <TabsTrigger value="All-Rounder" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3">AR</TabsTrigger>
              <TabsTrigger value="Bowler" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 rounded-none px-6 py-3">BOWL</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Players List */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="space-y-2">
          {filteredPlayers.map((player) => {
            const isSelected = selectedPlayers.includes(player.id);
            const isCaptain = captain === player.id;
            const isViceCaptain = viceCaptain === player.id;

            return (
              <Card key={player.id} className={`transition-all ${
                isSelected ? 'border-2 border-red-600 bg-red-50' : 'border hover:border-gray-300'
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="relative">
                        <img 
                          src={player.image} 
                          alt={player.name}
                          className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                        />
                        {isSelected && (
                          <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-gray-900">{player.name}</h3>
                          {isCaptain && <span className="bg-yellow-500 text-white px-2 py-0.5 rounded text-xs font-bold">C</span>}
                          {isViceCaptain && <span className="bg-gray-700 text-white px-2 py-0.5 rounded text-xs font-bold">VC</span>}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-gray-600">{player.role}</span>
                          <span className="text-sm font-semibold text-gray-900">{player.team}</span>
                          <span className="text-sm text-gray-600">{player.points} pts</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{player.credits}</p>
                        <p className="text-xs text-gray-600">Credits</p>
                      </div>
                    </div>
                    <div className="ml-4 flex items-center gap-2">
                      {isSelected && (
                        <>
                          <Button
                            size="sm"
                            variant={isCaptain ? "default" : "outline"}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCaptain(player.id);
                            }}
                            className="text-xs"
                          >
                            {isCaptain ? "Captain" : "C"}
                          </Button>
                          <Button
                            size="sm"
                            variant={isViceCaptain ? "default" : "outline"}
                            onClick={(e) => {
                              e.stopPropagation();
                              setViceCaptain(player.id);
                            }}
                            className="text-xs"
                          >
                            {isViceCaptain ? "Vice Captain" : "VC"}
                          </Button>
                        </>
                      )}
                      <Button
                        onClick={() => togglePlayer(player.id)}
                        variant={isSelected ? "destructive" : "default"}
                        className={isSelected ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
                      >
                        {isSelected ? "Remove" : <Plus className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
      </>
      )}
    </div>
  );
};

export default CreateTeamPage;
