"""
Seed script to populate the Future11 database with initial data
Run this script to add matches, players, and contests to the database
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_data():
    print("🌱 Starting database seeding...")
    
    # Clear existing data
    print("🗑️  Clearing existing data...")
    await db.matches.delete_many({})
    await db.players.delete_many({})
    await db.contests.delete_many({})
    await db.teams.delete_many({})
    await db.contest_entries.delete_many({})
    
    # Create matches
    print("⚽ Creating matches...")
    matches_data = [
        {
            "team1": "India",
            "team2": "Australia",
            "team1_short": "IND",
            "team2_short": "AUS",
            "match_type": "T20",
            "start_time": datetime.utcnow() + timedelta(hours=24),
            "venue": "Wankhede Stadium, Mumbai",
            "status": "upcoming",
            "spots_left": 15230,
            "total_spots": 20000,
            "created_at": datetime.utcnow()
        },
        {
            "team1": "England",
            "team2": "Pakistan",
            "team1_short": "ENG",
            "team2_short": "PAK",
            "match_type": "ODI",
            "start_time": datetime.utcnow() + timedelta(hours=48),
            "venue": "Lord's Cricket Ground, London",
            "status": "upcoming",
            "spots_left": 8400,
            "total_spots": 10000,
            "created_at": datetime.utcnow()
        },
        {
            "team1": "South Africa",
            "team2": "New Zealand",
            "team1_short": "SA",
            "team2_short": "NZ",
            "match_type": "T20",
            "start_time": datetime.utcnow() + timedelta(hours=72),
            "venue": "Cape Town Stadium",
            "status": "upcoming",
            "spots_left": 12500,
            "total_spots": 15000,
            "created_at": datetime.utcnow()
        }
    ]
    
    match_results = await db.matches.insert_many(matches_data)
    match_ids = [str(mid) for mid in match_results.inserted_ids]
    print(f"✅ Created {len(match_ids)} matches")
    
    # Create players for first match (IND vs AUS)
    print("👥 Creating players...")
    players_data = [
        # India Players
        {"name": "Virat Kohli", "role": "Batsman", "team": "IND", "credits": 11.0, "points": 856, "image": "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Rohit Sharma", "role": "Batsman", "team": "IND", "credits": 10.5, "points": 782, "image": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "KL Rahul", "role": "Wicket-Keeper", "team": "IND", "credits": 9.5, "points": 645, "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Hardik Pandya", "role": "All-Rounder", "team": "IND", "credits": 10.0, "points": 723, "image": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Jasprit Bumrah", "role": "Bowler", "team": "IND", "credits": 10.5, "points": 801, "image": "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Ravindra Jadeja", "role": "All-Rounder", "team": "IND", "credits": 9.5, "points": 678, "image": "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Mohammed Shami", "role": "Bowler", "team": "IND", "credits": 9.0, "points": 592, "image": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Shubman Gill", "role": "Batsman", "team": "IND", "credits": 9.0, "points": 534, "image": "https://images.unsplash.com/photo-1463453091185-61582044d556?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        # Australia Players
        {"name": "Steve Smith", "role": "Batsman", "team": "AUS", "credits": 10.5, "points": 798, "image": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "David Warner", "role": "Batsman", "team": "AUS", "credits": 10.0, "points": 756, "image": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Alex Carey", "role": "Wicket-Keeper", "team": "AUS", "credits": 8.5, "points": 487, "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Glenn Maxwell", "role": "All-Rounder", "team": "AUS", "credits": 9.5, "points": 689, "image": "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Pat Cummins", "role": "Bowler", "team": "AUS", "credits": 10.0, "points": 734, "image": "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Mitchell Starc", "role": "Bowler", "team": "AUS", "credits": 9.5, "points": 678, "image": "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
        {"name": "Adam Zampa", "role": "Bowler", "team": "AUS", "credits": 8.5, "points": 523, "image": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop", "match_id": match_ids[0], "created_at": datetime.utcnow()},
    ]
    
    await db.players.insert_many(players_data)
    print(f"✅ Created {len(players_data)} players")
    
    # Create contests for first match
    print("🏆 Creating contests...")
    contests_data = [
        {
            "name": "Mega Contest",
            "prize_pool": 100000,
            "entry_fee": 49,
            "spots": 50000,
            "spots_left": 23456,
            "winners": 35000,
            "first_prize": 5000,
            "type": "mega",
            "match_id": match_ids[0],
            "created_at": datetime.utcnow()
        },
        {
            "name": "Practice Contest",
            "prize_pool": 0,
            "entry_fee": 0,
            "spots": 10000,
            "spots_left": 8745,
            "winners": 5000,
            "first_prize": 0,
            "type": "practice",
            "match_id": match_ids[0],
            "created_at": datetime.utcnow()
        },
        {
            "name": "Head to Head",
            "prize_pool": 100,
            "entry_fee": 50,
            "spots": 2,
            "spots_left": 1,
            "winners": 1,
            "first_prize": 100,
            "type": "h2h",
            "match_id": match_ids[0],
            "created_at": datetime.utcnow()
        },
        {
            "name": "Winner Takes All",
            "prize_pool": 10000,
            "entry_fee": 100,
            "spots": 100,
            "spots_left": 45,
            "winners": 1,
            "first_prize": 10000,
            "type": "wta",
            "match_id": match_ids[0],
            "created_at": datetime.utcnow()
        }
    ]
    
    await db.contests.insert_many(contests_data)
    print(f"✅ Created {len(contests_data)} contests")
    
    print("✨ Database seeding completed successfully!")
    print(f"📊 Summary:")
    print(f"   - Matches: {len(match_ids)}")
    print(f"   - Players: {len(players_data)}")
    print(f"   - Contests: {len(contests_data)}")

if __name__ == "__main__":
    asyncio.run(seed_data())
    client.close()
