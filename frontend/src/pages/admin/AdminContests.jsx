import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { ArrowLeft, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import axios from 'axios';
import { toast } from '../../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminContests = () => {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  const [formData, setFormData] = useState({
    match_id: '',
    name: '',
    prize_pool: '',
    entry_fee: '',
    spots: '',
    winners: '',
    first_prize: '',
    type: 'practice'
  });

  const token = localStorage.getItem('future11_token');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [matchesRes, contestsRes] = await Promise.all([
        axios.get(`${API}/matches`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/admin/contests/all`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: [] }))
      ]);
      setMatches(matchesRes.data);
      setContests(contestsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContest = async (e) => {
    e.preventDefault();
    
    if (!formData.match_id) {
      toast({ title: \"Error\", description: \"Please select a match\", variant: \"destructive\" });
      return;
    }

    setProcessing(true);
    try {
      await axios.post(
        `${API}/admin/contests/create`,
        {
          match_id: formData.match_id,
          name: formData.name,
          prize_pool: parseInt(formData.prize_pool) || 0,
          entry_fee: parseInt(formData.entry_fee) || 0,
          spots: parseInt(formData.spots),
          winners: parseInt(formData.winners),
          first_prize: parseInt(formData.first_prize) || 0,
          type: formData.type
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast({ title: \"Success\", description: \"Contest created successfully\" });
      setCreateOpen(false);
      setFormData({
        match_id: '',
        name: '',
        prize_pool: '',
        entry_fee: '',
        spots: '',
        winners: '',
        first_prize: '',
        type: 'practice'
      });
      await fetchData();
    } catch (error) {
      toast({ 
        title: \"Error\", 
        description: error.response?.data?.detail || \"Failed to create contest\",
        variant: \"destructive\"
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className=\"min-h-screen bg-gray-50\">
      <header className=\"bg-white shadow-sm\">
        <div className=\"max-w-7xl mx-auto px-4 py-4\">
          <div className=\"flex items-center justify-between\">
            <div className=\"flex items-center space-x-4\">
              <Button variant=\"ghost\" size=\"icon\" onClick={() => navigate('/admin')}>
                <ArrowLeft className=\"w-5 h-5\" />
              </Button>
              <h1 className=\"text-2xl font-bold\">Manage Contests</h1>
            </div>
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button className=\"bg-green-600 hover:bg-green-700\">
                  <Plus className=\"w-4 h-4 mr-2\" />
                  Create Contest
                </Button>
              </DialogTrigger>
              <DialogContent className=\"max-w-2xl\">
                <DialogHeader>
                  <DialogTitle>Create New Contest</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateContest} className=\"space-y-4\">
                  <div className=\"grid grid-cols-2 gap-4\">
                    <div className=\"col-span-2\">
                      <Label htmlFor=\"match\">Select Match</Label>
                      <Select value={formData.match_id} onValueChange={(value) => setFormData({...formData, match_id: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder=\"Select a match\" />
                        </SelectTrigger>
                        <SelectContent>
                          {matches.map(match => (
                            <SelectItem key={match.id} value={match.id}>
                              {match.team1} vs {match.team2} - {match.matchType}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className=\"col-span-2\">
                      <Label htmlFor=\"name\">Contest Name</Label>
                      <Input
                        id=\"name\"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder=\"e.g., Mega Contest\"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor=\"type\">Contest Type</Label>
                      <Select value={formData.type} onValueChange={(value) => setFormData({...formData, type: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value=\"practice\">Practice</SelectItem>
                          <SelectItem value=\"mega\">Mega</SelectItem>
                          <SelectItem value=\"h2h\">Head to Head</SelectItem>
                          <SelectItem value=\"wta\">Winner Takes All</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor=\"prizePool\">Prize Pool (₹)</Label>
                      <Input
                        id=\"prizePool\"
                        type=\"number\"
                        value={formData.prize_pool}
                        onChange={(e) => setFormData({...formData, prize_pool: e.target.value})}
                        placeholder=\"0\"
                      />
                    </div>

                    <div>
                      <Label htmlFor=\"entry\">Entry Fee (₹)</Label>
                      <Input
                        id=\"entry\"
                        type=\"number\"
                        value={formData.entry_fee}
                        onChange={(e) => setFormData({...formData, entry_fee: e.target.value})}
                        placeholder=\"0\"
                      />
                    </div>

                    <div>
                      <Label htmlFor=\"spots\">Total Spots</Label>
                      <Input
                        id=\"spots\"
                        type=\"number\"
                        value={formData.spots}
                        onChange={(e) => setFormData({...formData, spots: e.target.value})}
                        placeholder=\"e.g., 10000\"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor=\"winners\">Number of Winners</Label>
                      <Input
                        id=\"winners\"
                        type=\"number\"
                        value={formData.winners}
                        onChange={(e) => setFormData({...formData, winners: e.target.value})}
                        placeholder=\"e.g., 5000\"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor=\"firstPrize\">First Prize (₹)</Label>
                      <Input
                        id=\"firstPrize\"
                        type=\"number\"
                        value={formData.first_prize}
                        onChange={(e) => setFormData({...formData, first_prize: e.target.value})}
                        placeholder=\"0\"
                      />
                    </div>
                  </div>

                  <Button type=\"submit\" className=\"w-full\" disabled={processing}>
                    {processing ? 'Creating...' : 'Create Contest'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className=\"max-w-7xl mx-auto px-4 py-6\">
        {loading ? (
          <p className=\"text-center text-gray-600\">Loading...</p>
        ) : (
          <div className=\"space-y-4\">
            {matches.map(match => {
              const matchContests = contests.filter(c => c.match_id === match.id);
              
              return (
                <Card key={match.id}>
                  <CardHeader>
                    <CardTitle className=\"text-lg\">
                      {match.team1} vs {match.team2} ({match.matchType})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {matchContests.length === 0 ? (
                      <p className=\"text-gray-600 text-sm\">No contests created yet</p>
                    ) : (
                      <div className=\"space-y-2\">
                        {matchContests.map(contest => (
                          <div key={contest.id} className=\"flex items-center justify-between p-3 bg-gray-50 rounded\">
                            <div>
                              <p className=\"font-semibold\">{contest.name}</p>
                              <p className=\"text-sm text-gray-600\">
                                Pool: ₹{contest.prizePool?.toLocaleString()} • Entry: ₹{contest.entry} • {contest.spots} spots
                              </p>
                            </div>
                            <div className=\"flex gap-2\">
                              <Button variant=\"outline\" size=\"sm\">Edit</Button>
                              <Button variant=\"destructive\" size=\"sm\">Delete</Button>
                            </div>
                          </div>
                        ))}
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

export default AdminContests;
