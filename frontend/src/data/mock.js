// Mock data for Future11 Fantasy App

export const mockMatches = [
  {
    id: 1,
    team1: "India",
    team2: "Australia",
    team1Short: "IND",
    team2Short: "AUS",
    matchType: "T20",
    startTime: "2025-07-16T19:00:00",
    venue: "Wankhede Stadium, Mumbai",
    status: "upcoming",
    spotsLeft: 15230,
    totalSpots: 20000
  },
  {
    id: 2,
    team1: "England",
    team2: "Pakistan",
    team1Short: "ENG",
    team2Short: "PAK",
    matchType: "ODI",
    startTime: "2025-07-17T14:30:00",
    venue: "Lord's Cricket Ground, London",
    status: "upcoming",
    spotsLeft: 8400,
    totalSpots: 10000
  },
  {
    id: 3,
    team1: "South Africa",
    team2: "New Zealand",
    team1Short: "SA",
    team2Short: "NZ",
    matchType: "T20",
    startTime: "2025-07-18T16:00:00",
    venue: "Cape Town Stadium",
    status: "upcoming",
    spotsLeft: 12500,
    totalSpots: 15000
  }
];

export const mockPlayers = {
  1: [
    // India Players
    { id: 1, name: "Virat Kohli", role: "Batsman", team: "IND", credits: 11.0, points: 856, image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=150&h=150&fit=crop" },
    { id: 2, name: "Rohit Sharma", role: "Batsman", team: "IND", credits: 10.5, points: 782, image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop" },
    { id: 3, name: "KL Rahul", role: "Wicket-Keeper", team: "IND", credits: 9.5, points: 645, image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop" },
    { id: 4, name: "Hardik Pandya", role: "All-Rounder", team: "IND", credits: 10.0, points: 723, image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop" },
    { id: 5, name: "Jasprit Bumrah", role: "Bowler", team: "IND", credits: 10.5, points: 801, image: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&h=150&fit=crop" },
    { id: 6, name: "Ravindra Jadeja", role: "All-Rounder", team: "IND", credits: 9.5, points: 678, image: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop" },
    { id: 7, name: "Mohammed Shami", role: "Bowler", team: "IND", credits: 9.0, points: 592, image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop" },
    { id: 8, name: "Shubman Gill", role: "Batsman", team: "IND", credits: 9.0, points: 534, image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=150&h=150&fit=crop" },
    // Australia Players
    { id: 9, name: "Steve Smith", role: "Batsman", team: "AUS", credits: 10.5, points: 798, image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop" },
    { id: 10, name: "David Warner", role: "Batsman", team: "AUS", credits: 10.0, points: 756, image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop" },
    { id: 11, name: "Alex Carey", role: "Wicket-Keeper", team: "AUS", credits: 8.5, points: 487, image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop" },
    { id: 12, name: "Glenn Maxwell", role: "All-Rounder", team: "AUS", credits: 9.5, points: 689, image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=150&h=150&fit=crop" },
    { id: 13, name: "Pat Cummins", role: "Bowler", team: "AUS", credits: 10.0, points: 734, image: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&h=150&fit=crop" },
    { id: 14, name: "Mitchell Starc", role: "Bowler", team: "AUS", credits: 9.5, points: 678, image: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop" },
    { id: 15, name: "Adam Zampa", role: "Bowler", team: "AUS", credits: 8.5, points: 523, image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop" }
  ]
};

export const mockContests = [
  {
    id: 1,
    name: "Mega Contest",
    prizePool: 100000,
    entry: 49,
    spots: 50000,
    spotsLeft: 23456,
    winners: 35000,
    firstPrize: 5000,
    type: "mega"
  },
  {
    id: 2,
    name: "Practice Contest",
    prizePool: 0,
    entry: 0,
    spots: 10000,
    spotsLeft: 8745,
    winners: 5000,
    firstPrize: 0,
    type: "practice"
  },
  {
    id: 3,
    name: "Head to Head",
    prizePool: 100,
    entry: 50,
    spots: 2,
    spotsLeft: 1,
    winners: 1,
    firstPrize: 100,
    type: "h2h"
  },
  {
    id: 4,
    name: "Winner Takes All",
    prizePool: 10000,
    entry: 100,
    spots: 100,
    spotsLeft: 45,
    winners: 1,
    firstPrize: 10000,
    type: "wta"
  }
];

export const mockUserTeams = [];
