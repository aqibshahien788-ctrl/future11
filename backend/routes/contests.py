from fastapi import APIRouter, HTTPException
from typing import List
from models.contest import Contest, ContestCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter()

def get_db():
    from server import db
    return db

@router.get("/contests/{match_id}", response_model=List[dict])
async def get_contests(match_id: str):
    """Get all contests for a specific match"""
    db = get_db()
    
    contests = await db.contests.find({"match_id": match_id}).to_list(100)
    
    result = []
    for contest in contests:
        result.append({
            "id": str(contest["_id"]),
            "name": contest["name"],
            "prizePool": contest["prize_pool"],
            "entry": contest["entry_fee"],
            "spots": contest["spots"],
            "spotsLeft": contest["spots_left"],
            "winners": contest["winners"],
            "firstPrize": contest["first_prize"],
            "type": contest["type"]
        })
    
    return result

@router.post("/contests", response_model=dict)
async def create_contest(contest: ContestCreate):
    """Create a new contest"""
    db = get_db()
    
    contest_dict = contest.model_dump()
    contest_dict["spots_left"] = contest_dict["spots"]
    contest_dict["created_at"] = datetime.utcnow()
    
    result = await db.contests.insert_one(contest_dict)
    
    return {
        "id": str(result.inserted_id),
        "message": "Contest created successfully"
    }
