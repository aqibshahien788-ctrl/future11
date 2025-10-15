#!/usr/bin/env python3
"""
Test data consistency across related endpoints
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

def test_data_consistency():
    """Test that data is consistent across related endpoints"""
    
    print("🔍 Testing Data Consistency Across Endpoints")
    print("=" * 50)
    
    # Get matches
    matches_response = requests.get(f"{API_BASE}/matches")
    matches = matches_response.json()
    match_id = matches[0]['id']
    
    print(f"✅ Match ID: {match_id}")
    
    # Get players for this match
    players_response = requests.get(f"{API_BASE}/players/{match_id}")
    players = players_response.json()
    
    print(f"✅ Players found: {len(players)}")
    
    # Verify players have the expected teams from the match
    match_teams = [matches[0]['team1Short'], matches[0]['team2Short']]
    player_teams = list(set([player['team'] for player in players]))
    
    print(f"✅ Match teams: {match_teams}")
    print(f"✅ Player teams: {player_teams}")
    
    # Check if player teams match match teams
    teams_match = all(team in match_teams for team in player_teams)
    print(f"✅ Teams consistency: {'PASS' if teams_match else 'FAIL'}")
    
    # Get contests for this match
    contests_response = requests.get(f"{API_BASE}/contests/{match_id}")
    contests = contests_response.json()
    
    print(f"✅ Contests found: {len(contests)}")
    
    # Create a team and verify it appears in user teams
    selected_players = [player['id'] for player in players[:11]]
    team_data = {
        "user_id": "consistency_test_user",
        "match_id": match_id,
        "team_name": "Consistency Test Team",
        "selected_players": selected_players,
        "captain_id": selected_players[0],
        "vice_captain_id": selected_players[1],
        "total_credits_used": 100.0
    }
    
    team_response = requests.post(f"{API_BASE}/teams", json=team_data)
    team_result = team_response.json()
    team_id = team_result['teamId']
    
    print(f"✅ Created team: {team_id}")
    
    # Get user teams and verify our team is there
    user_teams_response = requests.get(f"{API_BASE}/teams/user/consistency_test_user")
    user_teams = user_teams_response.json()
    
    team_found = any(team['id'] == team_id for team in user_teams)
    print(f"✅ Team in user teams: {'PASS' if team_found else 'FAIL'}")
    
    # Join a contest and verify it appears in user contest entries
    contest_id = contests[0]['id']
    entry_data = {
        "user_id": "consistency_test_user",
        "contest_id": contest_id,
        "team_id": team_id,
        "match_id": match_id
    }
    
    entry_response = requests.post(f"{API_BASE}/contest-entries", json=entry_data)
    entry_result = entry_response.json()
    entry_id = entry_result['entryId']
    
    print(f"✅ Joined contest: {entry_id}")
    
    # Get user contest entries and verify our entry is there
    user_entries_response = requests.get(f"{API_BASE}/contest-entries/user/consistency_test_user")
    user_entries = user_entries_response.json()
    
    entry_found = any(entry['id'] == entry_id for entry in user_entries)
    print(f"✅ Entry in user entries: {'PASS' if entry_found else 'FAIL'}")
    
    # Verify match IDs are consistent across all entities
    entry_match_id = user_entries[0]['matchId'] if user_entries else None
    team_match_id = user_teams[0]['matchId'] if user_teams else None
    
    match_ids_consistent = (entry_match_id == match_id and team_match_id == match_id)
    print(f"✅ Match IDs consistent: {'PASS' if match_ids_consistent else 'FAIL'}")
    
    print("\n" + "=" * 50)
    print("📊 DATA CONSISTENCY SUMMARY")
    print("=" * 50)
    
    all_tests_pass = teams_match and team_found and entry_found and match_ids_consistent
    
    print(f"🎯 Overall Result: {'ALL TESTS PASS' if all_tests_pass else 'SOME TESTS FAILED'}")
    
    return all_tests_pass

if __name__ == "__main__":
    success = test_data_consistency()
    print(f"\n🎯 Data consistency test: {'PASSED' if success else 'FAILED'}")