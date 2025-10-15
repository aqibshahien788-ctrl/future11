import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Users, Trophy, Wallet, Clock, TrendingUp } from 'lucide-react';
import axios from 'axios';
import { toast } from '../../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('future11_token');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/admin/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      if (error.response?.status === 403) {
        toast({ 
          title: "Access Denied", 
          description: "You don't have admin access",
          variant: "destructive"
        });
        navigate('/matches');
      } else {
        toast({ 
          title: "Error", 
          description: "Failed to fetch dashboard stats",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
          </div>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <div className="flex gap-4">
              <Button onClick={() => navigate('/admin/matches')}>Matches</Button>
              <Button onClick={() => navigate('/admin/contests')}>Contests</Button>
              <Button onClick={() => navigate('/admin/users')}>Users</Button>
              <Button onClick={() => navigate('/admin/payments')}>Payment Requests</Button>
              <Button onClick={() => navigate('/admin/withdrawals')}>Withdrawals</Button>
              <Button variant="outline" onClick={() => navigate('/matches')}>Back to App</Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.total_users || 0}
            icon={Users}
            color="bg-blue-500"
          />
          <StatCard
            title="Active Matches"
            value={stats?.active_matches || 0}
            icon={Trophy}
            color="bg-green-500"
          />
          <StatCard
            title="Total Wallet Balance"
            value={`₹${stats?.total_wallet_balance?.toFixed(0) || 0}`}
            icon={Wallet}
            color="bg-purple-500"
          />
          <StatCard
            title="Pending Withdrawals"
            value={stats?.pending_withdrawals || 0}
            icon={Clock}
            color="bg-red-500"
          />
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button 
                onClick={() => navigate('/admin/matches/create')}
                className="w-full"
              >
                Create Match
              </Button>
              <Button 
                onClick={() => navigate('/admin/contests/create')}
                className="w-full"
              >
                Create Contest
              </Button>
              <Button 
                onClick={() => navigate('/admin/withdrawals')}
                className="w-full bg-orange-600 hover:bg-orange-700"
              >
                Process Withdrawals
              </Button>
              <Button 
                onClick={() => navigate('/admin/users')}
                variant="outline"
                className="w-full"
              >
                Manage Users
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminDashboard;
