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

class Transaction(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    user_id: str
    transaction_type: str  # credit, debit, refund, withdrawal
    amount: float
    payment_method: Optional[str] = None  # upi, card, netbanking, wallet
    payment_gateway_id: Optional[str] = None
    status: str = "pending"  # pending, success, failed
    description: str
    balance_after: float
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class TransactionCreate(BaseModel):
    user_id: str
    transaction_type: str
    amount: float
    payment_method: Optional[str] = None
    description: str

class WithdrawalRequest(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    user_id: str
    amount: float
    bank_account_number: str
    bank_ifsc_code: str
    account_holder_name: str
    status: str = "pending"  # pending, processing, completed, rejected
    admin_notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    processed_at: Optional[datetime] = None

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class WithdrawalRequestCreate(BaseModel):
    amount: float
