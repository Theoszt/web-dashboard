from fastapi import APIRouter, HTTPException, status, Header
from pydantic import BaseModel
from uuid import uuid4
from datetime import datetime, timedelta
from app.schemas.model import LoginRequest

auth = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)


TOKENS: dict[str, dict] = {}
TOKEN_EXPIRE_MINUTES = 60 * 24 


def create_token(email: str):
    token = str(uuid4())
    expire = datetime.utcnow() + timedelta(minutes=TOKEN_EXPIRE_MINUTES)

    TOKENS[token] = {
        "email": email,
        "expire": expire
    }

    return token


def verify_token(token: str):
    data = TOKENS.get(token)

    if not data:
        return None

    if data["expire"] < datetime.utcnow():
        TOKENS.pop(token, None)
        return None

    return data


@auth.post("/login")
def login(payload: LoginRequest):

    # dummy user
    if payload.email != "admin@gmail.com" or payload.password != "admin123":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah"
        )

    access_token = create_token(payload.email)

    return {
        "access_token": access_token,
        "token_type": "simple"
    }



