# schemas.py - Pydantic schemas = the shape of data going IN and OUT of the API
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator


class UserCreate(BaseModel):      # IN: signup form (the server checks the same rules as React)
    full_name: str = Field(min_length=2, max_length=100)
    username: str = Field(min_length=4, max_length=20, pattern=r"^[A-Za-z0-9_]+$")
    email: EmailStr
    password: str = Field(min_length=8)

    @field_validator("password")
    @classmethod
    def strong_password(cls, value: str) -> str:
        if not any(c.isupper() for c in value):
            raise ValueError("Password needs an uppercase letter")
        if not any(c.islower() for c in value):
            raise ValueError("Password needs a lowercase letter")
        if not any(c.isdigit() for c in value):
            raise ValueError("Password needs a number")
        if value.isalnum():
            raise ValueError("Password needs a special character, e.g. ! @ #")
        return value


class UserRead(BaseModel):        # OUT: never includes the password
    id: int
    full_name: str | None
    username: str
    email: str

    model_config = {"from_attributes": True}  # lets Pydantic read a SQLAlchemy object


class Token(BaseModel):           # OUT: after login
    access_token: str
    token_type: str


class GoogleLogin(BaseModel):     # IN: the token Google gave the browser
    credential: str


class PostCreate(BaseModel):      # IN: new post form
    title: str
    content: str


class PostRead(BaseModel):        # OUT: a saved post
    id: int
    title: str
    content: str
    created_at: datetime
    user_id: int

    model_config = {"from_attributes": True}
