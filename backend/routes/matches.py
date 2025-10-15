from fastapi import APIRouter, HTTPException
from typing import List
from models.match import Match, MatchCreate
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime

router = APIRouter()

def get_db():
    from server import db
    return db

@router.get("/matches", response_model=List[dict])
async def get_matches():
    """Get all upcoming matches"""
    db = get_db()
    matches = await db.matches.find({"status": "upcoming"}).sort("start_time", 1).to_list(100)
    
    result = []
    for match in matches:
        result.append({
            "id": str(match["_id"]),
            "team1": match["team1"],
            "team2": match["team2"],
            "team1Short": match["team1_short"],
            "team2Short": match["team2_short"],
            "matchType": match["match_type"],
            "startTime": match["start_time"].isoformat(),
            "venue": match["venue"],
            "status": match["status"],
            "spotsLeft": match["spots_left"],
            "totalSpots": match["total_spots"]
        })
    
    return result

@router.get("/matches/{match_id}", response_model=dict)
async def get_match(match_id: str):
    """Get match by ID"""
    db = get_db()
    
    if not ObjectId.is_valid(match_id):
        raise HTTPException(status_code=400, detail="Invalid match ID")
    
    match = await db.matches.find_one({"_id": ObjectId(match_id)})
    
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    return {
        "id": str(match["_id"]),
        "team1": match["team1"],
        "team2": match["team2"],
        "team1Short": match["team1_short"],
        "team2Short": match["team2_short"],
        "matchType": match["match_type"],
        "startTime": match["start_time"].isoformat(),
        "venue": match["venue"],
        "status": match["status"],
        "spotsLeft": match["spots_left"],
        "totalSpots": match["total_spots"]
    }

@router.post("/matches", response_model=dict)
async def create_match(match: MatchCreate):
    """Create a new match"""
    db = get_db()
    
    match_dict = match.model_dump()
    match_dict["created_at"] = datetime.utcnow()
    match_dict["status"] = "upcoming"
    
    result = await db.matches.insert_one(match_dict)
    
    return {
        "id": str(result.inserted_id),
        "message": "Match created successfully"
    }
