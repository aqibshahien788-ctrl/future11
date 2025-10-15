from fastapi import APIRouter, HTTPException, Depends
from typing import List
from datetime import datetime
from models.payment import PaymentRequest, PaymentRequestCreate
from routes.auth import get_current_user
from bson import ObjectId

router = APIRouter()

def get_db():
    from server import db
    return db

@router.post("/payment/request-add-money")
async def request_add_money(
    payment_data: PaymentRequestCreate,
    user: dict = Depends(get_current_user)
):
    """Create payment request for adding money (manual approval by admin)"""
    db = get_db()
    
    if payment_data.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")
    
    if payment_data.amount > 100000:
        raise HTTPException(status_code=400, detail="Maximum add amount is ₹1,00,000")
    
    # Create payment request
    request_data = {
        "user_id": str(user["_id"]),
        "amount": payment_data.amount,
        "payment_method": payment_data.payment_method,
        "payment_proof": payment_data.payment_proof,
        "utr_number": payment_data.utr_number,
        "status": "pending",
        "created_at": datetime.utcnow()
    }
    
    result = await db.payment_requests.insert_one(request_data)
    
    return {
        "message": "Payment request submitted successfully",
        "request_id": str(result.inserted_id),
        "status": "pending",
        "note": "Your payment will be added to wallet once admin approves"
    }

@router.get("/payment/my-requests")
async def get_my_payment_requests(user: dict = Depends(get_current_user)):
    """Get user's payment requests"""
    db = get_db()
    
    requests = await db.payment_requests.find(


@router.get("/payment-settings/public")
async def get_public_payment_settings():
    """Get payment settings for users (public endpoint)"""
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
            "payment_instructions": "Please contact admin for payment details"
        }
    
    return {
        "upi_id": settings.get("upi_id"),
        "qr_code_url": settings.get("qr_code_url"),
        "bank_name": settings.get("bank_name"),
        "account_number": settings.get("account_number"),
        "ifsc_code": settings.get("ifsc_code"),
        "account_holder_name": settings.get("account_holder_name"),
        "payment_instructions": settings.get("payment_instructions", "Please contact admin for payment details")
    }


        {"user_id": str(user["_id"])}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    result = []
    for req in requests:
        result.append({
            "id": str(req["_id"]),
            "amount": req["amount"],
            "payment_method": req["payment_method"],
            "utr_number": req.get("utr_number"),
            "status": req["status"],
            "created_at": req["created_at"].isoformat(),
            "processed_at": req.get("processed_at").isoformat() if req.get("processed_at") else None,
            "admin_notes": req.get("admin_notes")
        })
    
    return result
