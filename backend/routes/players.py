from fastapi import APIRouter, HTTPException
from typing import List
from models.player import Player, PlayerCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter()

def get_db():
    from server import db
    return db

@router.get("/players/{match_id}", response_model=List[dict])
async def get_players(match_id: str):
    """Get all players for a specific match"""
    db = get_db()
    
    players = await db.players.find({"match_id": match_id}).to_list(100)
    
    result = []
    for player in players:
        result.append({
            "id": str(player["_id"]),
            "name": player["name"],
            "role": player["role"],
            "team": player["team"],
            "credits": player["credits"],
            "points": player["points"],
            "image": player["image"]
        })
    
    return result

@router.post("/players", response_model=dict)
async def create_player(player: PlayerCreate):
    """Create a new player"""
    db = get_db()
    
    player_dict = player.model_dump()
    player_dict["created_at"] = datetime.utcnow()
    
    result = await db.players.insert_one(player_dict)
    
    return {
        "id": str(result.inserted_id),
        "message": "Player created successfully"
    }

@router.post("/players/bulk", response_model=dict)
async def create_players_bulk(players: List[PlayerCreate]):
    """Create multiple players at once"""
    db = get_db()
    
    players_dict = []
    for player in players:
        player_dict = player.model_dump()
        player_dict["created_at"] = datetime.utcnow()
        players_dict.append(player_dict)
    
    result = await db.players.insert_many(players_dict)
    
    return {
        "count": len(result.inserted_ids),
        "message": f"{len(result.inserted_ids)} players created successfully"
    }
