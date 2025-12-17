# ShineNet Social 🌤️

ShineNet Social is a minimal, full-stack social networking application. This project has been transitioned from a static `localStorage` prototype to a robust application featuring a **FastAPI** backend, **SQLModel** (SQLite) database, and an **Axios-driven** frontend.



## 🚀 Features
- **User Authentication**: Signup and Login functionality linked to a SQL database.
- **Dynamic Feed**: Real-time post fetching and creation without page reloads (AJAX).
- **Personal Profile**: Dedicated space to view user-specific info and history.
- **Persistent Data**: Uses SQLite to ensure posts and users are saved even after server restarts.
- **CORS Enabled**: Backend configured to allow secure communication with the frontend.

---

## 📂 Project Structure

```text
your-repo/
│
├── back_files/              # Backend (FastAPI & SQLModel)
│   ├── main.py              # API Endpoints & Logic
│   ├── models.py            # SQLModel Table Definitions
│   ├── database.py          # Database Connection & Session Handling
│   └── requirements.txt     # Python Dependencies
│
└── front_files/             # Frontend (HTML/CSS/JS)
    ├── index.html           # Main Feed
    ├── pages/               # Sub-pages (Login, Signup, Profile, Feed)
    └── src/
        ├── css/             # Stylesheets
        └── js/
            └── main.js      # Frontend Logic (Axios Integration)
