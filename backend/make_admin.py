"""
Script to make a user admin
Run: python make_admin.py <phone_number>
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import sys

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def make_admin(phone_number):
    print(f"🔍 Looking for user with phone: {phone_number}")
    
    user = await db.users.find_one({"phone_number": phone_number})
    
    if not user:
        print(f"❌ User with phone {phone_number} not found")
        return False
    
    # Update user to admin
    result = await db.users.update_one(
        {"phone_number": phone_number},
        {"$set": {"is_admin": True}}
    )
    
    if result.modified_count > 0:
        print(f"✅ User {phone_number} is now an admin!")
        return True
    else:
        print(f"ℹ️  User {phone_number} was already an admin")
        return True

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python make_admin.py <phone_number>")
        print("Example: python make_admin.py 9876543210")
        sys.exit(1)
    
    phone = sys.argv[1]
    asyncio.run(make_admin(phone))
    client.close()
