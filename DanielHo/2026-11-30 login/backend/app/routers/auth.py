from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import Session
from sqlalchemy import select

from app.database import get_db
from app.models.user import User
from app.schemas.user import (
    UserCreate,
    UserLogin,
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)

router = APIRouter(
    prefix="/auth",
    tags=["Auth"],
)


@router.post("/signup")
def signup(
    user: UserCreate,
    db: Session = Depends(get_db),
):
    existing = db.scalar(
        select(User).where(
            User.email == user.email
        )
    )

    if existing:
        raise HTTPException(
            400,
            "User exists",
        )

    new_user = User(
        username=user.username,
        email=user.email,
        hashed_password=hash_password(
            user.password
        ),
    )

    db.add(new_user)
    db.commit()

    return {
        "message": "User created"
    }


@router.post("/login")
def login(
    user: UserLogin,
    db: Session = Depends(get_db),
):
    db_user = db.scalar(
        select(User).where(
            User.email == user.email
        )
    )

    if not db_user:
        raise HTTPException(
            401,
            "Invalid credentials",
        )

    if not verify_password(
        user.password,
        db_user.hashed_password,
    ):
        raise HTTPException(
            401,
            "Invalid credentials",
        )

    token = create_access_token(
        {
            "sub": str(db_user.id)
        }
    )

    return {
        "access_token": token
    }