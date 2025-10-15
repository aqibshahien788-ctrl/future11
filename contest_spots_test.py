#!/usr/bin/env python3
"""
Test to verify contest spots decrease after joining
"""

import requests
import json

# Get backend URL from frontend .env file
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except Exception as e:
        print(f"❌ Error reading backend URL: {e}")
        return None

BASE_URL = get_backend_url()
API_BASE = f"{BASE_URL}/api"

def test_contest_spots_functionality():
    """Test that contest spots decrease when users join"""
    
    # Get matches
    matches_response = requests.get(f"{API_BASE}/matches")
    matches = matches_response.json()
    match_id = matches[0]['id']
    
    # Get contests for the match
    contests_response = requests.get(f"{API_BASE}/contests/{match_id}")
    contests = contests_response.json()
    
    # Find a contest with available spots
    available_contest = None
    for contest in contests:
        if contest['spotsLeft'] > 0:
            available_contest = contest
            break
    
    if not available_contest:
        print("❌ No contests with available spots found")
        return False
    
    print(f"🎯 Testing contest: {available_contest['name']}")
    print(f"📊 Initial spots left: {available_contest['spotsLeft']}")
    
    # Get players for team creation
    players_response = requests.get(f"{API_BASE}/players/{match_id}")
    players = players_response.json()
    
    # Create a team
    selected_players = [player['id'] for player in players[:11]]
    team_data = {
        "user_id": "spots_test_user",
        "match_id": match_id,
        "team_name": "Spots Test Team",
        "selected_players": selected_players,
        "captain_id": selected_players[0],
        "vice_captain_id": selected_players[1],
        "total_credits_used": 100.0
    }
    
    team_response = requests.post(f"{API_BASE}/teams", json=team_data)
    team_result = team_response.json()
    team_id = team_result['teamId']
    
    print(f"✅ Created team: {team_id}")
    
    # Join the contest
    entry_data = {
        "user_id": "spots_test_user",
        "contest_id": available_contest['id'],
        "team_id": team_id,
        "match_id": match_id
    }
    
    entry_response = requests.post(f"{API_BASE}/contest-entries", json=entry_data)
    entry_result = entry_response.json()
    
    print(f"✅ Joined contest: {entry_result['entryId']}")
    
    # Check contests again to see if spots decreased
    contests_after_response = requests.get(f"{API_BASE}/contests/{match_id}")
    contests_after = contests_after_response.json()
    
    # Find the same contest
    updated_contest = None
    for contest in contests_after:
        if contest['id'] == available_contest['id']:
            updated_contest = contest
            break
    
    if updated_contest:
        print(f"📊 Spots left after joining: {updated_contest['spotsLeft']}")
        
        if updated_contest['spotsLeft'] == available_contest['spotsLeft'] - 1:
            print("✅ Contest spots decreased correctly!")
            return True
        else:
            print(f"❌ Contest spots did not decrease correctly. Expected: {available_contest['spotsLeft'] - 1}, Got: {updated_contest['spotsLeft']}")
            return False
    else:
        print("❌ Could not find updated contest")
        return False

if __name__ == "__main__":
    success = test_contest_spots_functionality()
    print(f"\n🎯 Contest spots test: {'PASSED' if success else 'FAILED'}")