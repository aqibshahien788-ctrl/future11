from fastapi import APIRouter, HTTPException, Depends
from typing import List
from datetime import datetime
from models.transaction import Transaction, TransactionCreate, WithdrawalRequest, WithdrawalRequestCreate
from routes.auth import get_current_user
from bson import ObjectId

router = APIRouter()

def get_db():
    from server import db
    return db

@router.post("/wallet/add-money")
async def add_money_to_wallet(
    amount: float,
    payment_method: str = "upi",
    payment_gateway_id: str = None,
    user: dict = Depends(get_current_user)
):
    """Add money to user wallet"""
    db = get_db()
    
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")
    
    if amount > 100000:
        raise HTTPException(status_code=400, detail="Maximum add amount is ₹1,00,000")
    
    # Get current balance
    current_balance = user.get("wallet_balance", 0.0)
    new_balance = current_balance + amount
    
    # Create transaction record
    transaction_data = {
        "user_id": str(user["_id"]),
        "transaction_type": "credit",
        "amount": amount,
        "payment_method": payment_method,
        "payment_gateway_id": payment_gateway_id or f"mock_{datetime.utcnow().timestamp()}",
        "status": "success",
        "description": f"Added money to wallet via {payment_method}",
        "balance_after": new_balance,
        "created_at": datetime.utcnow()
    }
    
    await db.transactions.insert_one(transaction_data)
    
    # Update user wallet balance
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"wallet_balance": new_balance, "updated_at": datetime.utcnow()}}
    )
    
    return {
        "message": "Money added successfully",
        "amount": amount,
        "new_balance": new_balance,
        "transaction_id": str(transaction_data["_id"]) if "_id" in transaction_data else None
    }

@router.get("/wallet/balance")
async def get_wallet_balance(user: dict = Depends(get_current_user)):
    """Get user wallet balance"""
    return {
        "balance": user.get("wallet_balance", 0.0),
        "user_id": str(user["_id"])
    }

@router.get("/transactions")
async def get_transactions(user: dict = Depends(get_current_user)):
    """Get user transaction history"""
    db = get_db()
    
    transactions = await db.transactions.find(
        {"user_id": str(user["_id"])}
    ).sort("created_at", -1).limit(100).to_list(100)
    
    result = []
    for txn in transactions:
        result.append({
            "id": str(txn["_id"]),
            "type": txn["transaction_type"],
            "amount": txn["amount"],
            "status": txn["status"],
            "description": txn["description"],
            "payment_method": txn.get("payment_method"),
            "balance_after": txn["balance_after"],
            "created_at": txn["created_at"].isoformat()
        })
    
    return result

@router.post("/wallet/withdraw")
async def request_withdrawal(amount: float, user: dict = Depends(get_current_user)):
    """Request withdrawal from wallet"""
    db = get_db()
    
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")
    
    current_balance = user.get("wallet_balance", 0.0)
    
    if amount > current_balance:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    if amount < 100:
        raise HTTPException(status_code=400, detail="Minimum withdrawal amount is ₹100")
    
    # Check if user has bank details
    if not user.get("bank_account_number") or not user.get("bank_ifsc_code"):
        raise HTTPException(status_code=400, detail="Please add bank details to your profile first")
    
    # Create withdrawal request
    withdrawal_data = {
        "user_id": str(user["_id"]),
        "amount": amount,
        "bank_account_number": user["bank_account_number"],
        "bank_ifsc_code": user["bank_ifsc_code"],
        "account_holder_name": user.get("bank_account_holder_name", user.get("name", "")),
        "status": "pending",
        "created_at": datetime.utcnow()
    }
    
    result = await db.withdrawal_requests.insert_one(withdrawal_data)
    
    # Deduct amount from wallet (hold it)
    new_balance = current_balance - amount
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"wallet_balance": new_balance, "updated_at": datetime.utcnow()}}
    )
    
    # Create transaction record
    transaction_data = {
        "user_id": str(user["_id"]),
        "transaction_type": "debit",
        "amount": amount,
        "status": "pending",
        "description": "Withdrawal request created",
        "balance_after": new_balance,
        "created_at": datetime.utcnow()
    }
    
    await db.transactions.insert_one(transaction_data)
    
    return {
        "message": "Withdrawal request submitted successfully",
        "request_id": str(result.inserted_id),
        "amount": amount,
        "status": "pending",
        "estimated_time": "1-3 business days"
    }

@router.get("/wallet/withdrawals")
async def get_withdrawal_requests(user: dict = Depends(get_current_user)):
    """Get user withdrawal requests"""
    db = get_db()
    
    withdrawals = await db.withdrawal_requests.find(
        {"user_id": str(user["_id"])}
    ).sort("created_at", -1).to_list(50)
    
    result = []
    for withdrawal in withdrawals:
        result.append({
            "id": str(withdrawal["_id"]),
            "amount": withdrawal["amount"],
            "status": withdrawal["status"],
            "bank_account_number": withdrawal["bank_account_number"][-4:],  # Show last 4 digits only
            "created_at": withdrawal["created_at"].isoformat(),
            "processed_at": withdrawal.get("processed_at").isoformat() if withdrawal.get("processed_at") else None
        })
    
    return result
