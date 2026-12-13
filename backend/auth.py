
from pwdlib import PasswordHash

# Create secure password hashing system
password_hash = PasswordHash.recommended()


# Convert normal password into a secure hash
def hash_password(password: str):
    return password_hash.hash(password)


# Verify user password during login
def verify_password(plain_password: str, hashed_password: str):
    return password_hash.verify(plain_password, hashed_password)

import jwt
from datetime import datetime, timedelta, timezone

SECRET_KEY = "event_booking_secret_key_change_later"
ALGORITHM = "HS256"


def create_access_token(user_id: int, role: str):
    expire = datetime.now(timezone.utc) + timedelta(minutes=30)

    payload = {
        "sub": str(user_id),
        "role": role,
        "exp": expire
    }

    token = jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return token

