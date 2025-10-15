from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema):
        field_schema.update(type="string")

class Match(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    team1: str
    team2: str
    team1_short: str
    team2_short: str
    match_type: str
    start_time: datetime
    venue: str
    status: str = "upcoming"
    spots_left: int
    total_spots: int
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class MatchCreate(BaseModel):
    team1: str
    team2: str
    team1_short: str
    team2_short: str
    match_type: str
    start_time: datetime
    venue: str
    spots_left: int = 20000
    total_spots: int = 20000
