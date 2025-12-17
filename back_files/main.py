from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from typing import List
from database import init_db, get_session
from models import User, Post

app = FastAPI(title="ShineNet Social API")

# Enable CORS for Axios
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

# --- AUTH ROUTES ---

@app.post("/api/signup")
def signup(user: User, session: Session = Depends(get_session)):
    existing = session.exec(select(User).where(User.email == user.email)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already used")
    session.add(user)
    session.commit()
    session.refresh(user)
    return {"id": user.id, "name": user.name, "email": user.email}

@app.post("/api/login")
def login(data: dict, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(
        User.email == data["email"], 
        User.password == data["password"]
    )).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"id": user.id, "name": user.name, "email": user.email}

# --- POST ROUTES ---

@app.get("/api/posts", response_model=List[Post])
def read_posts(session: Session = Depends(get_session)):
    # Equivalent to your sort((a,b)=>b.created - a.created)
    return session.exec(select(Post).order_by(Post.created.desc())).all()

@app.post("/api/posts")
def create_post(post: Post, session: Session = Depends(get_session)):
    session.add(post)
    session.commit()
    session.refresh(post)
    return post

@app.delete("/api/posts/{post_id}")
def delete_post(post_id: int, userId: int = Query(...), session: Session = Depends(get_session)):
    post = session.get(Post, post_id)
    if not post or post.userId != userId:
        raise HTTPException(status_code=403, detail="Unauthorized deletion")
    session.delete(post)
    session.commit()
    return {"ok": True}