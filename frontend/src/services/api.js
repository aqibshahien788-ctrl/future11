import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Helper to generate a simple user ID (in real app, this would come from authentication)
export const getUserId = () => {
  let userId = localStorage.getItem('future11_user_id');
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('future11_user_id', userId);
  }
  return userId;
};

// Match APIs
export const getMatches = async () => {
  try {
    const response = await axios.get(`${API}/matches`);
    return response.data;
  } catch (error) {
    console.error('Error fetching matches:', error);
    throw error;
  }
};

export const getMatch = async (matchId) => {
  try {
    const response = await axios.get(`${API}/matches/${matchId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching match:', error);
    throw error;
  }
};

// Player APIs
export const getPlayers = async (matchId) => {
  try {
    const response = await axios.get(`${API}/players/${matchId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching players:', error);
    throw error;
  }
};

// Contest APIs
export const getContests = async (matchId) => {
  try {
    const response = await axios.get(`${API}/contests/${matchId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching contests:', error);
    throw error;
  }
};

// Team APIs
export const createTeam = async (teamData) => {
  try {
    const response = await axios.post(`${API}/teams`, teamData);
    return response.data;
  } catch (error) {
    console.error('Error creating team:', error);
    throw error;
  }
};

export const getUserTeams = async (userId) => {
  try {
    const response = await axios.get(`${API}/teams/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user teams:', error);
    throw error;
  }
};

export const getTeam = async (teamId) => {
  try {
    const response = await axios.get(`${API}/teams/${teamId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching team:', error);
    throw error;
  }
};

// Contest Entry APIs
export const joinContest = async (entryData) => {
  try {
    const response = await axios.post(`${API}/contest-entries`, entryData);
    return response.data;
  } catch (error) {
    console.error('Error joining contest:', error);
    throw error;
  }
};

export const getUserContestEntries = async (userId) => {
  try {
    const response = await axios.get(`${API}/contest-entries/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching contest entries:', error);
    throw error;
  }
};
