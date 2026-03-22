from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from datetime import datetime
from bson import ObjectId
from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_user_id,
)
from app.core.exceptions import ConflictException, UnauthorizedException
from app.database.mongodb import get_database
from app.models.schemas import (
    UserRegisterRequest,
    UserLoginRequest,
    TokenResponse,
    UserResponse,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(data: UserRegisterRequest):
    db = get_database()
    existing = await db.users.find_one({"email": data.email.lower()})
    if existing:
        raise ConflictException("Email already registered")

    doc = {
        "email": data.email.lower(),
        "hashed_password": get_password_hash(data.password),
        "full_name": data.full_name,
        "github_username": data.github_username,
        "created_at": datetime.utcnow(),
        "is_active": True,
    }
    result = await db.users.insert_one(doc)
    user_id = str(result.inserted_id)

    return UserResponse(
        id=user_id,
        email=doc["email"],
        full_name=doc["full_name"],
        github_username=doc.get("github_username"),
        created_at=doc["created_at"],
    )


@router.post("/login", response_model=TokenResponse)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    db = get_database()
    user = await db.users.find_one({"email": form_data.username.lower()})
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise UnauthorizedException("Incorrect email or password")

    token = create_access_token({"sub": str(user["_id"])})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_in=1800,
    )


@router.get("/me", response_model=UserResponse)
async def get_me(user_id: str = Depends(get_current_user_id)):
    db = get_database()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise UnauthorizedException("User not found")

    analyses_count = await db.analyses.count_documents({"user_id": user_id})
    return UserResponse(
        id=user_id,
        email=user["email"],
        full_name=user["full_name"],
        github_username=user.get("github_username"),
        created_at=user["created_at"],
        analyses_count=analyses_count,
    )


@router.put("/me/github")
async def update_github_username(
    github_username: str,
    user_id: str = Depends(get_current_user_id),
):
    db = get_database()
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"github_username": github_username}},
    )
    return {"message": "GitHub username updated"}
