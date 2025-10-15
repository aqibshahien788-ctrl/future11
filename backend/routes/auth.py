from fastapi import APIRouter, HTTPException, Depends, Header
from typing import Optional
from datetime import datetime, timedelta
from models.user import User, UserCreate, UserUpdate, OTP, OTPVerify
from utils.auth import generate_otp, create_access_token, verify_token
from bson import ObjectId

router = APIRouter()

def get_db():
    from server import db
    return db

async def get_current_user(authorization: Optional[str] = Header(None)):
    """Get current user from JWT token"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        token = authorization.replace("Bearer ", "")
        payload = verify_token(token)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        db = get_db()
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        return user
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid authentication")

@router.post("/send-otp")
async def send_otp(phone_number: str):
    """Send OTP to phone number"""
    db = get_db()
    
    # Validate phone number (basic validation)
    if not phone_number or len(phone_number) != 10:
        raise HTTPException(status_code=400, detail="Invalid phone number")
    
    # Generate OTP
    otp_code = generate_otp()
    
    # Store OTP in database
    otp_data = {
        "phone_number": phone_number,
        "otp_code": otp_code,
        "expires_at": datetime.utcnow() + timedelta(minutes=10),
        "is_used": False,
        "created_at": datetime.utcnow()
    }
    
    await db.otps.insert_one(otp_data)
    
    # In production, send SMS here using Twilio, SNS, etc.
    # For MVP, we'll return the OTP in response (REMOVE IN PRODUCTION!)
    
    return {
        "message": "OTP sent successfully",
        "otp": otp_code,  # Remove this in production!
        "expires_in": "10 minutes"
    }

@router.post("/verify-otp")
async def verify_otp(otp_data: OTPVerify):
    """Verify OTP and login/register user"""
    db = get_db()
    
    # Find valid OTP
    otp_record = await db.otps.find_one({
        "phone_number": otp_data.phone_number,
        "otp_code": otp_data.otp_code,
        "is_used": False,
        "expires_at": {"$gt": datetime.utcnow()}
    })
    
    if not otp_record:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    # Mark OTP as used
    await db.otps.update_one(
        {"_id": otp_record["_id"]},
        {"$set": {"is_used": True}}
    )
    
    # Check if user exists
    user = await db.users.find_one({"phone_number": otp_data.phone_number})
    
    is_new_user = False
    if not user:
        # Create new user
        is_new_user = True
        user_data = {
            "phone_number": otp_data.phone_number,
            "is_verified": True,
            "wallet_balance": 0.0,
            "is_kyc_verified": False,
            "is_admin": False,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        result = await db.users.insert_one(user_data)
        user = await db.users.find_one({"_id": result.inserted_id})
    
    # Create JWT token
    access_token = create_access_token({
        "user_id": str(user["_id"]),
        "phone_number": user["phone_number"]
    })
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "is_new_user": is_new_user,
        "user": {
            "id": str(user["_id"]),
            "phone_number": user["phone_number"],
            "username": user.get("username"),
            "name": user.get("name"),
            "email": user.get("email"),
            "wallet_balance": user.get("wallet_balance", 0.0),
            "is_kyc_verified": user.get("is_kyc_verified", False),
            "is_admin": user.get("is_admin", False)
        }
    }

@router.get("/me")
async def get_profile(user: dict = Depends(get_current_user)):
    """Get current user profile"""
    return {
        "id": str(user["_id"]),
        "phone_number": user["phone_number"],
        "username": user.get("username"),
        "name": user.get("name"),
        "email": user.get("email"),
        "wallet_balance": user.get("wallet_balance", 0.0),
        "bank_account_number": user.get("bank_account_number"),
        "bank_ifsc_code": user.get("bank_ifsc_code"),
        "bank_account_holder_name": user.get("bank_account_holder_name"),
        "upi_id": user.get("upi_id"),
        "pan_number": user.get("pan_number"),
        "is_kyc_verified": user.get("is_kyc_verified", False),
        "is_admin": user.get("is_admin", False),
        "created_at": user["created_at"].isoformat() if user.get("created_at") else None
    }

@router.put("/profile")
async def update_profile(update_data: UserUpdate, user: dict = Depends(get_current_user)):
    """Update user profile"""
    db = get_db()
    
    update_dict = update_data.model_dump(exclude_unset=True)
    if not update_dict:
        raise HTTPException(status_code=400, detail="No data to update")
    
    update_dict["updated_at"] = datetime.utcnow()
    
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": update_dict}
    )
    
    updated_user = await db.users.find_one({"_id": user["_id"]})
    
    return {
        "message": "Profile updated successfully",
        "user": {
            "id": str(updated_user["_id"]),
            "phone_number": updated_user["phone_number"],
            "name": updated_user.get("name"),
            "email": updated_user.get("email"),
            "wallet_balance": updated_user.get("wallet_balance", 0.0)
        }
    }
