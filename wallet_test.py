#!/usr/bin/env python3
"""
Comprehensive Wallet System Testing for Future11 App
Tests authentication and wallet endpoints with realistic data
"""

import requests
import json
import sys
import os
from datetime import datetime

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
if not BASE_URL:
    print("❌ Could not get backend URL from frontend/.env")
    sys.exit(1)

API_BASE = f"{BASE_URL}/api"

print(f"🔗 Testing Wallet System at: {API_BASE}")
print("=" * 60)

# Test results tracking
test_results = {
    "passed": 0,
    "failed": 0,
    "errors": []
}

# Global variables for test data
auth_token = None
user_data = None

def log_test(test_name, success, details=""):
    """Log test results"""
    if success:
        print(f"✅ {test_name}")
        if details:
            print(f"   📝 {details}")
        test_results["passed"] += 1
    else:
        print(f"❌ {test_name} - {details}")
        test_results["failed"] += 1
        test_results["errors"].append(f"{test_name}: {details}")

def test_send_otp():
    """Test sending OTP to phone number 8888888888"""
    try:
        phone_number = "8888888888"
        response = requests.post(f"{API_BASE}/auth/send-otp", params={"phone_number": phone_number}, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "otp" in data and "message" in data:
                log_test("Send OTP", True, f"OTP: {data['otp']}")
                return data["otp"]
            else:
                log_test("Send OTP", False, f"Missing OTP in response: {data}")
                return None
        else:
            log_test("Send OTP", False, f"Status code: {response.status_code}, Response: {response.text}")
            return None
    except Exception as e:
        log_test("Send OTP", False, f"Exception: {str(e)}")
        return None

def test_verify_otp(phone_number, otp_code):
    """Test verifying OTP and getting auth token"""
    global auth_token, user_data
    try:
        otp_data = {
            "phone_number": phone_number,
            "otp_code": otp_code
        }
        
        response = requests.post(f"{API_BASE}/auth/verify-otp", json=otp_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                auth_token = data["access_token"]
                user_data = data["user"]
                log_test("Verify OTP", True, f"User ID: {user_data['id']}, Balance: ₹{user_data['wallet_balance']}")
                return True
            else:
                log_test("Verify OTP", False, f"Missing token or user in response: {data}")
                return False
        else:
            log_test("Verify OTP", False, f"Status code: {response.status_code}, Response: {response.text}")
            return False
    except Exception as e:
        log_test("Verify OTP", False, f"Exception: {str(e)}")
        return False

def get_auth_headers():
    """Get authorization headers"""
    if not auth_token:
        return {}
    return {"Authorization": f"Bearer {auth_token}"}

def test_add_money_to_wallet():
    """Test adding ₹500 to wallet"""
    try:
        add_money_data = {
            "amount": 500.0,
            "payment_method": "upi",
            "payment_gateway_id": "test_payment_123"
        }
        
        response = requests.post(
            f"{API_BASE}/wallet/wallet/add-money", 
            json=add_money_data,
            headers=get_auth_headers(),
            timeout=10
        )
        
        if response.status_code in [200, 201]:
            data = response.json()
            if "new_balance" in data and "amount" in data:
                log_test("Add Money to Wallet", True, f"Added ₹{data['amount']}, New Balance: ₹{data['new_balance']}")
                return data["new_balance"]
            else:
                log_test("Add Money to Wallet", False, f"Missing balance info in response: {data}")
                return None
        else:
            log_test("Add Money to Wallet", False, f"Status code: {response.status_code}, Response: {response.text}")
            return None
    except Exception as e:
        log_test("Add Money to Wallet", False, f"Exception: {str(e)}")
        return None

def test_get_wallet_balance():
    """Test getting wallet balance"""
    try:
        response = requests.get(
            f"{API_BASE}/wallet/wallet/balance",
            headers=get_auth_headers(),
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            if "balance" in data:
                log_test("Get Wallet Balance", True, f"Current Balance: ₹{data['balance']}")
                return data["balance"]
            else:
                log_test("Get Wallet Balance", False, f"Missing balance in response: {data}")
                return None
        else:
            log_test("Get Wallet Balance", False, f"Status code: {response.status_code}, Response: {response.text}")
            return None
    except Exception as e:
        log_test("Get Wallet Balance", False, f"Exception: {str(e)}")
        return None

def test_get_transactions():
    """Test getting transaction history"""
    try:
        response = requests.get(
            f"{API_BASE}/wallet/transactions",
            headers=get_auth_headers(),
            timeout=10
        )
        
        if response.status_code == 200:
            transactions = response.json()
            if isinstance(transactions, list):
                if len(transactions) > 0:
                    transaction = transactions[0]
                    required_fields = ['id', 'type', 'amount', 'status', 'description', 'balance_after', 'created_at']
                    missing_fields = [field for field in required_fields if field not in transaction]
                    
                    if not missing_fields:
                        log_test("Get Transactions", True, f"Found {len(transactions)} transactions")
                        return transactions
                    else:
                        log_test("Get Transactions", False, f"Missing fields in transaction: {missing_fields}")
                        return None
                else:
                    log_test("Get Transactions", True, "No transactions found (valid empty response)")
                    return []
            else:
                log_test("Get Transactions", False, "Invalid response format")
                return None
        else:
            log_test("Get Transactions", False, f"Status code: {response.status_code}, Response: {response.text}")
            return None
    except Exception as e:
        log_test("Get Transactions", False, f"Exception: {str(e)}")
        return None

def test_update_profile_with_bank_details():
    """Test updating profile with bank details"""
    try:
        bank_details = {
            "bank_account_number": "1234567890",
            "bank_ifsc_code": "SBIN0001234",
            "bank_account_holder_name": "Test User"
        }
        
        response = requests.put(
            f"{API_BASE}/auth/profile",
            json=bank_details,
            headers=get_auth_headers(),
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            if "message" in data and "user" in data:
                log_test("Update Profile with Bank Details", True, f"Bank details added successfully")
                return True
            else:
                log_test("Update Profile with Bank Details", False, f"Unexpected response format: {data}")
                return False
        else:
            log_test("Update Profile with Bank Details", False, f"Status code: {response.status_code}, Response: {response.text}")
            return False
    except Exception as e:
        log_test("Update Profile with Bank Details", False, f"Exception: {str(e)}")
        return False

def test_withdraw_money():
    """Test withdrawing ₹200 from wallet"""
    try:
        withdraw_data = {
            "amount": 200.0
        }
        
        response = requests.post(
            f"{API_BASE}/wallet/wallet/withdraw",
            json=withdraw_data,
            headers=get_auth_headers(),
            timeout=10
        )
        
        if response.status_code in [200, 201]:
            data = response.json()
            if "request_id" in data and "amount" in data:
                log_test("Withdraw Money", True, f"Withdrawal request created: ₹{data['amount']}, Request ID: {data['request_id']}")
                return data["request_id"]
            else:
                log_test("Withdraw Money", False, f"Missing request info in response: {data}")
                return None
        else:
            log_test("Withdraw Money", False, f"Status code: {response.status_code}, Response: {response.text}")
            return None
    except Exception as e:
        log_test("Withdraw Money", False, f"Exception: {str(e)}")
        return None

def test_get_withdrawal_requests():
    """Test getting withdrawal requests"""
    try:
        response = requests.get(
            f"{API_BASE}/wallet/wallet/withdrawals",
            headers=get_auth_headers(),
            timeout=10
        )
        
        if response.status_code == 200:
            withdrawals = response.json()
            if isinstance(withdrawals, list):
                if len(withdrawals) > 0:
                    withdrawal = withdrawals[0]
                    required_fields = ['id', 'amount', 'status', 'bank_account_number', 'created_at']
                    missing_fields = [field for field in required_fields if field not in withdrawal]
                    
                    if not missing_fields:
                        log_test("Get Withdrawal Requests", True, f"Found {len(withdrawals)} withdrawal requests")
                        return withdrawals
                    else:
                        log_test("Get Withdrawal Requests", False, f"Missing fields in withdrawal: {missing_fields}")
                        return None
                else:
                    log_test("Get Withdrawal Requests", True, "No withdrawal requests found (valid empty response)")
                    return []
            else:
                log_test("Get Withdrawal Requests", False, "Invalid response format")
                return None
        else:
            log_test("Get Withdrawal Requests", False, f"Status code: {response.status_code}, Response: {response.text}")
            return None
    except Exception as e:
        log_test("Get Withdrawal Requests", False, f"Exception: {str(e)}")
        return None

def test_health_check():
    """Test basic health check"""
    try:
        response = requests.get(f"{API_BASE}/health", timeout=10)
        if response.status_code == 200:
            data = response.json()
            log_test("Health Check", True, f"Status: {data.get('status')}")
            return True
        else:
            log_test("Health Check", False, f"Status code: {response.status_code}")
            return False
    except Exception as e:
        log_test("Health Check", False, f"Exception: {str(e)}")
        return False

def main():
    """Run all wallet system tests"""
    print("🚀 Starting Future11 Wallet System Tests")
    print(f"📅 Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)
    
    # Test 1: Health Check
    if not test_health_check():
        print("❌ Health check failed - backend may not be running")
        return False
    
    # Test 2: Send OTP
    otp_code = test_send_otp()
    if not otp_code:
        print("❌ Cannot proceed without OTP")
        return False
    
    # Test 3: Verify OTP and get auth token
    if not test_verify_otp("8888888888", otp_code):
        print("❌ Cannot proceed without authentication")
        return False
    
    print(f"\n🔐 Authentication successful! Token: {auth_token[:20]}...")
    
    # Test 4: Add money to wallet
    new_balance = test_add_money_to_wallet()
    if new_balance is None:
        print("❌ Failed to add money to wallet")
        return False
    
    # Test 5: Get wallet balance
    current_balance = test_get_wallet_balance()
    if current_balance is None:
        print("❌ Failed to get wallet balance")
        return False
    
    # Verify balance matches
    if abs(current_balance - new_balance) < 0.01:  # Allow for floating point precision
        log_test("Balance Verification", True, f"Balance matches: ₹{current_balance}")
    else:
        log_test("Balance Verification", False, f"Balance mismatch: expected ₹{new_balance}, got ₹{current_balance}")
    
    # Test 6: Get transaction history
    transactions = test_get_transactions()
    if transactions is None:
        print("❌ Failed to get transactions")
        return False
    
    # Test 7: Update profile with bank details
    if not test_update_profile_with_bank_details():
        print("❌ Failed to update profile with bank details")
        return False
    
    # Test 8: Withdraw money
    withdrawal_id = test_withdraw_money()
    if not withdrawal_id:
        print("❌ Failed to create withdrawal request")
        return False
    
    # Test 9: Get withdrawal requests
    withdrawals = test_get_withdrawal_requests()
    if withdrawals is None:
        print("❌ Failed to get withdrawal requests")
        return False
    
    # Test 10: Verify final balance after withdrawal
    final_balance = test_get_wallet_balance()
    if final_balance is not None:
        expected_balance = current_balance - 200.0  # After ₹200 withdrawal
        if abs(final_balance - expected_balance) < 0.01:
            log_test("Final Balance Verification", True, f"Balance after withdrawal: ₹{final_balance}")
        else:
            log_test("Final Balance Verification", False, f"Balance mismatch after withdrawal: expected ₹{expected_balance}, got ₹{final_balance}")
    
    # Print Summary
    print("\n" + "=" * 60)
    print("📊 WALLET SYSTEM TEST SUMMARY")
    print("=" * 60)
    print(f"✅ Passed: {test_results['passed']}")
    print(f"❌ Failed: {test_results['failed']}")
    print(f"📈 Success Rate: {(test_results['passed'] / (test_results['passed'] + test_results['failed']) * 100):.1f}%")
    
    if test_results['errors']:
        print("\n🔍 FAILED TESTS:")
        for error in test_results['errors']:
            print(f"   • {error}")
    
    print("\n🎯 WALLET ENDPOINTS STATUS:")
    wallet_endpoints = [
        "Health Check",
        "Send OTP",
        "Verify OTP", 
        "Add Money to Wallet",
        "Get Wallet Balance",
        "Get Transactions",
        "Update Profile with Bank Details",
        "Withdraw Money",
        "Get Withdrawal Requests"
    ]
    
    for endpoint in wallet_endpoints:
        status = "✅" if not any(endpoint in error for error in test_results['errors']) else "❌"
        print(f"   {status} {endpoint}")
    
    return test_results['failed'] == 0

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)