from fastapi import APIRouter, HTTPException
from typing import List
from models.contest_entry import ContestEntry, ContestEntryCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter()

def get_db():
    from server import db
    return db

@router.post("/contest-entries", response_model=dict)
async def join_contest(entry: ContestEntryCreate):
    """Join a contest with a team"""
    db = get_db()
    
    # Check if contest exists
    if ObjectId.is_valid(entry.contest_id):
        contest = await db.contests.find_one({"_id": ObjectId(entry.contest_id)})
    else:
        raise HTTPException(status_code=400, detail="Invalid contest ID")
    
    if not contest:
        raise HTTPException(status_code=404, detail="Contest not found")
    
    # Check if spots are available
    if contest["spots_left"] <= 0:
        raise HTTPException(status_code=400, detail="Contest is full")
    
    # Check if user already joined this contest with same team
    existing_entry = await db.contest_entries.find_one({
        "user_id": entry.user_id,
        "contest_id": entry.contest_id,
        "team_id": entry.team_id
    })
    
    if existing_entry:
        raise HTTPException(status_code=400, detail="Already joined this contest with this team")
    
    entry_dict = entry.model_dump()
    entry_dict["joined_at"] = datetime.utcnow()
    
    result = await db.contest_entries.insert_one(entry_dict)
    
    # Decrease spots left in contest
    await db.contests.update_one(
        {"_id": ObjectId(entry.contest_id)},
        {"$inc": {"spots_left": -1}}
    )
    
    return {
        "entryId": str(result.inserted_id),
        "message": "Successfully joined contest"
    }

@router.get("/contest-entries/user/{user_id}", response_model=List[dict])
async def get_user_contest_entries(user_id: str):
    """Get all contest entries for a user"""
    db = get_db()
    
    entries = await db.contest_entries.find({"user_id": user_id}).to_list(100)
    
    result = []
    for entry in entries:
        result.append({
            "id": str(entry["_id"]),
            "contestId": entry["contest_id"],
            "teamId": entry["team_id"],
            "matchId": entry["match_id"],
            "joinedAt": entry["joined_at"].isoformat()
        })
    
    return result
