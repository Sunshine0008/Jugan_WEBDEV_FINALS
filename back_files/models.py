from typing import Optional, List
from datetime import datetime
from sqlmodel import Field, SQLModel, Relationship

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    email: str = Field(unique=True, index=True)
    password: str
    
    # Relationship to posts
    posts: List["Post"] = Relationship(back_populates="author")

class Post(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    content: str
    created: datetime = Field(default_factory=datetime.utcnow)
    
    # Foreign Key linking to User
    userId: int = Field(foreign_key="user.id")
    userName: str # To avoid complex joins on the frontend
    
    author: Optional[User] = Relationship(back_populates="posts")