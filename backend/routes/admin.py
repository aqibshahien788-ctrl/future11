from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime
from models.match import Match, MatchCreate
from models.contest import Contest, ContestCreate
from models.user import User
from models.transaction import WithdrawalRequest
from routes.auth import get_current_user
from bson import ObjectId
from models.payment_settings import PaymentSettings, PaymentSettingsUpdate


router = APIRouter()

def get_db():
    from server import db
    return db

async def verify_admin(user: dict = Depends(get_current_user)):
    """Verify user is admin"""
    if not user.get("is_admin", False):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# Dashboard Stats
@router.get("/dashboard/stats")
async def get_dashboard_stats(admin: dict = Depends(verify_admin)):
    """Get admin dashboard statistics"""
    db = get_db()
    
    # Get counts
    total_users = await db.users.count_documents({})
    total_matches = await db.matches.count_documents({})
    active_matches = await db.matches.count_documents({"status": "upcoming"})
    total_contests = await db.contests.count_documents({})
    pending_withdrawals = await db.withdrawal_requests.count_documents({"status": "pending"})
    
    # Get total wallet balance
    users = await db.users.find({}, {"wallet_balance": 1}).to_list(10000)
    total_wallet_balance = sum([u.get("wallet_balance", 0) for u in users])
    
    # Get recent transactions
    recent_transactions = await db.transactions.find(
        {"status": "success"}
    ).sort("created_at", -1).limit(10).to_list(10)
    
    total_deposits = sum([t["amount"] for t in recent_transactions if t["transaction_type"] == "credit"])
    
    return {
        "total_users": total_users,
        "total_matches": total_matches,
        "active_matches": active_matches,
        "total_contests": total_contests,
        "pending_withdrawals": pending_withdrawals,
        "total_wallet_balance": total_wallet_balance,
        "total_deposits_today": total_deposits
    }

# Match Management
@router.post("/matches/create")
async def admin_create_match(match: MatchCreate, admin: dict = Depends(verify_admin)):
    """Create new match (admin only)"""
    db = get_db()
    
    match_dict = match.model_dump()
    match_dict["created_at"] = datetime.utcnow()
    match_dict["status"] = "upcoming"
    
    result = await db.matches.insert_one(match_dict)
    
    return {
        "id": str(result.inserted_id),
        "message": "Match created successfully"
    }

@router.put("/matches/{match_id}")
async def admin_update_match(
    match_id: str,
    update_data: dict,
    admin: dict = Depends(verify_admin)
):
    """Update match details"""
    db = get_db()
    
    if not ObjectId.is_valid(match_id):
        raise HTTPException(status_code=400, detail="Invalid match ID")
    
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.matches.update_one(
        {"_id": ObjectId(match_id)},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Match not found")
    
    return {"message": "Match updated successfully"}

@router.delete("/matches/{match_id}")
async def admin_delete_match(match_id: str, admin: dict = Depends(verify_admin)):
    """Delete match"""
    db = get_db()
    
    if not ObjectId.is_valid(match_id):
        raise HTTPException(status_code=400, detail="Invalid match ID")
    
    result = await db.matches.delete_one({"_id": ObjectId(match_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Match not found")
    
    return {"message": "Match deleted successfully"}

# Contest Management
@router.post("/contests/create")
async def admin_create_contest(contest: ContestCreate, admin: dict = Depends(verify_admin)):
    """Create new contest (admin only)"""
    db = get_db()
    
    contest_dict = contest.model_dump()
    contest_dict["spots_left"] = contest_dict["spots"]
    contest_dict["created_at"] = datetime.utcnow()
    
    result = await db.contests.insert_one(contest_dict)
    
    return {
        "id": str(result.inserted_id),
        "message": "Contest created successfully"
    }

@router.put("/contests/{contest_id}")

@router.get("/contests/all")
async def admin_get_all_contests(admin: dict = Depends(verify_admin)):
    """Get all contests"""
    db = get_db()
    
    contests = await db.contests.find({}).sort("created_at", -1).to_list(1000)
    
    result = []
    for contest in contests:
        result.append({
            "id": str(contest["_id"]),
            "match_id": contest["match_id"],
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


async def admin_update_contest(
    contest_id: str,
    update_data: dict,
    admin: dict = Depends(verify_admin)
):
    """Update contest details"""
    db = get_db()
    
    if not ObjectId.is_valid(contest_id):
        raise HTTPException(status_code=400, detail="Invalid contest ID")
    
    result = await db.contests.update_one(
        {"_id": ObjectId(contest_id)},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Contest not found")
    
    return {"message": "Contest updated successfully"}

# User Management
@router.get("/users")
async def admin_get_users(
    skip: int = 0,
    limit: int = 50,
    admin: dict = Depends(verify_admin)
):
    """Get all users"""
    db = get_db()
    
    users = await db.users.find({}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    
    result = []
    for user in users:
        result.append({
            "id": str(user["_id"]),
            "phone_number": user["phone_number"],
            "name": user.get("name"),
            "email": user.get("email"),
            "wallet_balance": user.get("wallet_balance", 0.0),
            "is_kyc_verified": user.get("is_kyc_verified", False),
            "created_at": user["created_at"].isoformat()
        })
    
    return result

@router.put("/users/{user_id}/kyc/approve")
async def admin_approve_kyc(user_id: str, admin: dict = Depends(verify_admin)):
    """Approve user KYC"""
    db = get_db()
    
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")
    
    result = await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"is_kyc_verified": True, "updated_at": datetime.utcnow()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "KYC approved successfully"}


# Payment Request Management
@router.get("/payments/pending")
async def admin_get_pending_payments(admin: dict = Depends(verify_admin)):
    """Get all pending payment requests"""
    db = get_db()
    
    payments = await db.payment_requests.find(
        {"status": "pending"}
    ).sort("created_at", -1).to_list(100)
    
    result = []
    for payment in payments:
        # Get user details
        user = await db.users.find_one({"_id": ObjectId(payment["user_id"])})
        
        result.append({
            "id": str(payment["_id"]),
            "user_id": payment["user_id"],
            "user_name": user.get("name") if user else None,
            "user_phone": user.get("phone_number") if user else None,
            "amount": payment["amount"],
            "payment_method": payment["payment_method"],
            "utr_number": payment.get("utr_number"),
            "payment_proof": payment.get("payment_proof"),
            "status": payment["status"],
            "created_at": payment["created_at"].isoformat()
        })
    
    return result

@router.put("/payments/{payment_id}/approve")
async def admin_approve_payment(
    payment_id: str,
    admin_notes: Optional[str] = None,
    admin: dict = Depends(verify_admin)
):
    """Approve payment request and add money to wallet"""
    db = get_db()
    
    if not ObjectId.is_valid(payment_id):
        raise HTTPException(status_code=400, detail="Invalid payment ID")
    
    payment = await db.payment_requests.find_one({"_id": ObjectId(payment_id)})
    
    if not payment:
        raise HTTPException(status_code=404, detail="Payment request not found")
    
    if payment["status"] != "pending":
        raise HTTPException(status_code=400, detail="Payment already processed")
    
    # Get user and current balance
    user = await db.users.find_one({"_id": ObjectId(payment["user_id"])})
    current_balance = user.get("wallet_balance", 0.0)
    new_balance = current_balance + payment["amount"]
    
    # Update payment request status
    await db.payment_requests.update_one(
        {"_id": ObjectId(payment_id)},
        {"$set": {
            "status": "approved",
            "processed_at": datetime.utcnow(),
            "admin_notes": admin_notes
        }}
    )
    
    # Update user wallet
    await db.users.update_one(
        {"_id": ObjectId(payment["user_id"])},
        {"$set": {"wallet_balance": new_balance, "updated_at": datetime.utcnow()}}
    )
    
    # Create transaction record
    transaction_data = {
        "user_id": payment["user_id"],
        "transaction_type": "credit",
        "amount": payment["amount"],
        "payment_method": payment["payment_method"],
        "status": "success",
        "description": f"Money added to wallet via {payment['payment_method']} (Manual approval)",
        "balance_after": new_balance,
        "created_at": datetime.utcnow()
    }
    
    await db.transactions.insert_one(transaction_data)
    


# Payment Settings Management
@router.get("/payment-settings")
async def get_payment_settings(admin: dict = Depends(verify_admin)):
    """Get payment settings for manual payments"""
    db = get_db()
    
    settings = await db.payment_settings.find_one({})
    
    if not settings:
        return {
            "upi_id": None,
            "qr_code_url": None,
            "bank_name": None,
            "account_number": None,
            "ifsc_code": None,
            "account_holder_name": None,
            "payment_instructions": None
        }
    
    return {
        "upi_id": settings.get("upi_id"),
        "qr_code_url": settings.get("qr_code_url"),
        "bank_name": settings.get("bank_name"),
        "account_number": settings.get("account_number"),
        "ifsc_code": settings.get("ifsc_code"),
        "account_holder_name": settings.get("account_holder_name"),
        "payment_instructions": settings.get("payment_instructions")
    }

@router.put("/payment-settings")
async def update_payment_settings(
    settings: PaymentSettingsUpdate,
    admin: dict = Depends(verify_admin)
):
    """Update payment settings"""
    db = get_db()
    
    settings_dict = settings.model_dump(exclude_unset=True)
    settings_dict["updated_at"] = datetime.utcnow()
    
    # Upsert payment settings
    result = await db.payment_settings.update_one(
        {},
        {"$set": settings_dict},
        upsert=True
    )
    
    return {"message": "Payment settings updated successfully"}


    return {"message": "Payment approved and money added to wallet"}

@router.put("/payments/{payment_id}/reject")
async def admin_reject_payment(
    payment_id: str,
    admin_notes: str,
    admin: dict = Depends(verify_admin)
):
    """Reject payment request"""
    db = get_db()
    
    if not ObjectId.is_valid(payment_id):
        raise HTTPException(status_code=400, detail="Invalid payment ID")
    
    payment = await db.payment_requests.find_one({"_id": ObjectId(payment_id)})
    
    if not payment:
        raise HTTPException(status_code=404, detail="Payment request not found")
    
    if payment["status"] != "pending":
        raise HTTPException(status_code=400, detail="Payment already processed")
    
    # Update payment request status
    await db.payment_requests.update_one(
        {"_id": ObjectId(payment_id)},
        {"$set": {
            "status": "rejected",
            "processed_at": datetime.utcnow(),
            "admin_notes": admin_notes
        }}
    )
    
    return {"message": "Payment request rejected"}


# Withdrawal Management
@router.get("/withdrawals/pending")
async def admin_get_pending_withdrawals(admin: dict = Depends(verify_admin)):
    """Get all pending withdrawal requests"""
    db = get_db()
    
    withdrawals = await db.withdrawal_requests.find(
        {"status": "pending"}
    ).sort("created_at", -1).to_list(100)
    
    result = []
    for withdrawal in withdrawals:
        # Get user details
        user = await db.users.find_one({"_id": ObjectId(withdrawal["user_id"])})
        
        result.append({
            "id": str(withdrawal["_id"]),
            "user_id": withdrawal["user_id"],
            "user_name": user.get("name") if user else None,
            "user_phone": user.get("phone_number") if user else None,
            "amount": withdrawal["amount"],
            "bank_account_number": withdrawal["bank_account_number"],
            "bank_ifsc_code": withdrawal["bank_ifsc_code"],
            "account_holder_name": withdrawal["account_holder_name"],
            "status": withdrawal["status"],
            "created_at": withdrawal["created_at"].isoformat()
        })
    
    return result

@router.put("/withdrawals/{withdrawal_id}/approve")
async def admin_approve_withdrawal(
    withdrawal_id: str,
    admin_notes: Optional[str] = None,
    admin: dict = Depends(verify_admin)
):
    """Approve withdrawal request"""
    db = get_db()
    
    if not ObjectId.is_valid(withdrawal_id):
        raise HTTPException(status_code=400, detail="Invalid withdrawal ID")
    
    withdrawal = await db.withdrawal_requests.find_one({"_id": ObjectId(withdrawal_id)})
    
    if not withdrawal:
        raise HTTPException(status_code=404, detail="Withdrawal request not found")
    
    # Update withdrawal status
    update_data = {
        "status": "completed",
        "processed_at": datetime.utcnow(),
        "admin_notes": admin_notes
    }
    
    await db.withdrawal_requests.update_one(
        {"_id": ObjectId(withdrawal_id)},
        {"$set": update_data}
    )
    
    # Update transaction status
    await db.transactions.update_one(
        {
            "user_id": withdrawal["user_id"],
            "transaction_type": "debit",
            "amount": withdrawal["amount"],
            "status": "pending"
        },
        {"$set": {"status": "success"}}
    )
    
    return {"message": "Withdrawal approved successfully"}

@router.put("/withdrawals/{withdrawal_id}/reject")
async def admin_reject_withdrawal(
    withdrawal_id: str,
    admin_notes: str,
    admin: dict = Depends(verify_admin)
):
    """Reject withdrawal request and refund amount"""
    db = get_db()
    
    if not ObjectId.is_valid(withdrawal_id):
        raise HTTPException(status_code=400, detail="Invalid withdrawal ID")
    
    withdrawal = await db.withdrawal_requests.find_one({"_id": ObjectId(withdrawal_id)})
    
    if not withdrawal:
        raise HTTPException(status_code=404, detail="Withdrawal request not found")
    
    # Update withdrawal status
    update_data = {
        "status": "rejected",
        "processed_at": datetime.utcnow(),
        "admin_notes": admin_notes
    }
    
    await db.withdrawal_requests.update_one(
        {"_id": ObjectId(withdrawal_id)},
        {"$set": update_data}
    )
    
    # Refund amount to user wallet
    user = await db.users.find_one({"_id": ObjectId(withdrawal["user_id"])})
    new_balance = user.get("wallet_balance", 0) + withdrawal["amount"]
    
    await db.users.update_one(
        {"_id": ObjectId(withdrawal["user_id"])},
        {"$set": {"wallet_balance": new_balance}}
    )
    
    # Create refund transaction
    refund_transaction = {
        "user_id": withdrawal["user_id"],
        "transaction_type": "refund",
        "amount": withdrawal["amount"],
        "status": "success",
        "description": f"Withdrawal rejected - Refund: {admin_notes}",
        "balance_after": new_balance,
        "created_at": datetime.utcnow()
    }
    
    await db.transactions.insert_one(refund_transaction)
    
    return {"message": "Withdrawal rejected and amount refunded"}
