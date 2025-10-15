# Future11 Fantasy App - Backend Contracts

## Overview
This document outlines the API contracts, data models, and integration plan for the Future11 fantasy sports application.

## Data Models

### 1. Match Model
```python
{
    "_id": ObjectId,
    "team1": str,
    "team2": str,
    "team1_short": str,
    "team2_short": str,
    "match_type": str,  # T20, ODI, TEST
    "start_time": datetime,
    "venue": str,
    "status": str,  # upcoming, live, completed
    "spots_left": int,
    "total_spots": int,
    "created_at": datetime
}
```

### 2. Player Model
```python
{
    "_id": ObjectId,
    "name": str,
    "role": str,  # Batsman, Bowler, All-Rounder, Wicket-Keeper
    "team": str,  # Team short code
    "credits": float,
    "points": int,
    "image": str,
    "match_id": ObjectId,
    "created_at": datetime
}
```

### 3. Contest Model
```python
{
    "_id": ObjectId,
    "name": str,
    "prize_pool": int,
    "entry_fee": int,
    "spots": int,
    "spots_left": int,
    "winners": int,
    "first_prize": int,
    "type": str,  # mega, practice, h2h, wta
    "match_id": ObjectId,
    "created_at": datetime
}
```

### 4. User Team Model
```python
{
    "_id": ObjectId,
    "user_id": str,  # Simple user identifier
    "match_id": ObjectId,
    "team_name": str,
    "selected_players": [ObjectId],  # Array of player IDs
    "captain_id": ObjectId,
    "vice_captain_id": ObjectId,
    "total_credits_used": float,
    "created_at": datetime,
    "updated_at": datetime
}
```

### 5. User Contest Entry Model
```python
{
    "_id": ObjectId,
    "user_id": str,
    "contest_id": ObjectId,
    "team_id": ObjectId,
    "match_id": ObjectId,
    "joined_at": datetime
}
```

## API Endpoints

### Match Endpoints

#### GET /api/matches
**Description**: Get all upcoming matches
**Response**:
```json
[
  {
    "id": "match_id",
    "team1": "India",
    "team2": "Australia",
    "team1Short": "IND",
    "team2Short": "AUS",
    "matchType": "T20",
    "startTime": "2025-07-16T19:00:00",
    "venue": "Wankhede Stadium, Mumbai",
    "status": "upcoming",
    "spotsLeft": 15230,
    "totalSpots": 20000
  }
]
```

#### GET /api/matches/:matchId
**Description**: Get match details by ID
**Response**: Single match object

#### POST /api/matches
**Description**: Create a new match (admin)
**Request Body**:
```json
{
  "team1": "India",
  "team2": "Australia",
  "team1Short": "IND",
  "team2Short": "AUS",
  "matchType": "T20",
  "startTime": "2025-07-16T19:00:00",
  "venue": "Wankhede Stadium, Mumbai"
}
```

### Player Endpoints

#### GET /api/players/:matchId
**Description**: Get all players for a specific match
**Response**:
```json
[
  {
    "id": "player_id",
    "name": "Virat Kohli",
    "role": "Batsman",
    "team": "IND",
    "credits": 11.0,
    "points": 856,
    "image": "image_url"
  }
]
```

#### POST /api/players
**Description**: Add players for a match
**Request Body**:
```json
{
  "matchId": "match_id",
  "players": [...]
}
```

### Contest Endpoints

#### GET /api/contests/:matchId
**Description**: Get all contests for a match
**Response**:
```json
[
  {
    "id": "contest_id",
    "name": "Mega Contest",
    "prizePool": 100000,
    "entry": 49,
    "spots": 50000,
    "spotsLeft": 23456,
    "winners": 35000,
    "firstPrize": 5000,
    "type": "mega"
  }
]
```

#### POST /api/contests
**Description**: Create a new contest
**Request Body**:
```json
{
  "matchId": "match_id",
  "name": "Mega Contest",
  "prizePool": 100000,
  "entryFee": 49,
  "spots": 50000
}
```

### Team Endpoints

#### POST /api/teams
**Description**: Create/Save user team
**Request Body**:
```json
{
  "userId": "user_123",
  "matchId": "match_id",
  "teamName": "My Team",
  "selectedPlayers": ["player_id1", "player_id2", ...],
  "captainId": "player_id",
  "viceCaptainId": "player_id"
}
```
**Response**:
```json
{
  "teamId": "team_id",
  "message": "Team created successfully"
}
```

#### GET /api/teams/user/:userId
**Description**: Get all teams created by user
**Response**: Array of team objects

#### GET /api/teams/:teamId
**Description**: Get specific team details
**Response**: Single team object with populated player data

### Contest Entry Endpoints

#### POST /api/contest-entries
**Description**: Join a contest with a team
**Request Body**:
```json
{
  "userId": "user_123",
  "contestId": "contest_id",
  "teamId": "team_id",
  "matchId": "match_id"
}
```

#### GET /api/contest-entries/user/:userId
**Description**: Get all contest entries for a user
**Response**: Array of contest entries

## Mock Data Replacement Plan

### Files to Update:
1. **src/pages/MatchesPage.jsx**
   - Replace `mockMatches` import with API call to `/api/matches`
   - Add useEffect to fetch matches on component mount
   - Add loading state

2. **src/pages/CreateTeamPage.jsx**
   - Replace `mockPlayers[matchId]` with API call to `/api/players/:matchId`
   - Update handleSaveTeam to POST to `/api/teams`
   - Add loading and error states

3. **src/pages/ContestsPage.jsx**
   - Replace `mockContests` with API call to `/api/contests/:matchId`
   - Update handleJoinContest to POST to `/api/contest-entries`
   - Add success/error handling

4. **Remove/Keep mock.js**
   - Keep for reference but not import in components

## Implementation Steps

### Phase 1: Backend Setup
1. Create MongoDB models in `/app/backend/models/`
2. Create API routes in `/app/backend/routes/`
3. Update server.py to include new routes
4. Seed database with initial match and player data

### Phase 2: Frontend Integration
1. Create API service file `/app/frontend/src/services/api.js`
2. Update MatchesPage to use API
3. Update CreateTeamPage to use API
4. Update ContestsPage to use API
5. Add proper error handling and loading states

### Phase 3: Testing
1. Test all CRUD operations
2. Test team creation flow
3. Test contest joining flow
4. Verify data persistence

## Notes
- Using simple userId (string) instead of full authentication for MVP
- All monetary values in INR (₹)
- Timestamps in UTC
- Image URLs using placeholder service (Unsplash)
