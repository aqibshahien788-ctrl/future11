from fastapi import APIRouter, HTTPException
from typing import List
from models.team import Team, TeamCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter()

def get_db():
    from server import db
    return db

@router.post("/teams", response_model=dict)
async def create_team(team: TeamCreate):
    """Create/Save a user team"""
    db = get_db()
    
    # Validate that we have exactly 11 players
    if len(team.selected_players) != 11:
        raise HTTPException(status_code=400, detail="Team must have exactly 11 players")
    
    # Validate captain and vice-captain are in the team
    if team.captain_id not in team.selected_players:
        raise HTTPException(status_code=400, detail="Captain must be in the selected players")
    
    if team.vice_captain_id not in team.selected_players:
        raise HTTPException(status_code=400, detail="Vice-captain must be in the selected players")
    
    if team.captain_id == team.vice_captain_id:
        raise HTTPException(status_code=400, detail="Captain and vice-captain must be different")
    
    team_dict = team.model_dump()
    team_dict["created_at"] = datetime.utcnow()
    team_dict["updated_at"] = datetime.utcnow()
    
    result = await db.teams.insert_one(team_dict)
    
    return {
        "teamId": str(result.inserted_id),
        "message": "Team created successfully"
    }

@router.get("/teams/user/{user_id}", response_model=List[dict])
async def get_user_teams(user_id: str):
    """Get all teams created by a user"""
    db = get_db()
    
    teams = await db.teams.find({"user_id": user_id}).to_list(100)
    
    result = []
    for team in teams:
        result.append({
            "id": str(team["_id"]),
            "matchId": team["match_id"],
            "teamName": team["team_name"],
            "selectedPlayers": team["selected_players"],
            "captainId": team["captain_id"],
            "viceCaptainId": team["vice_captain_id"],
            "totalCreditsUsed": team["total_credits_used"],
            "createdAt": team["created_at"].isoformat()
        })
    
    return result

@router.get("/teams/{team_id}", response_model=dict)
async def get_team(team_id: str):
    """Get specific team details"""
    db = get_db()
    
    if not ObjectId.is_valid(team_id):
        raise HTTPException(status_code=400, detail="Invalid team ID")
    
    team = await db.teams.find_one({"_id": ObjectId(team_id)})
    
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    return {
        "id": str(team["_id"]),
        "userId": team["user_id"],
        "matchId": team["match_id"],
        "teamName": team["team_name"],
        "selectedPlayers": team["selected_players"],
        "captainId": team["captain_id"],
        "viceCaptainId": team["vice_captain_id"],
        "totalCreditsUsed": team["total_credits_used"],
        "createdAt": team["created_at"].isoformat()
    }
