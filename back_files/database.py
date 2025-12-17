from sqlmodel import create_engine, SQLModel, Session
from sqlalchemy.pool import StaticPool

sqlite_url = "sqlite:///./shinenet.db"
# StaticPool is used for SQLite to allow multiple threads to access it
engine = create_engine(sqlite_url, connect_args={"check_same_thread": False}, poolclass=StaticPool)

def init_db():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session