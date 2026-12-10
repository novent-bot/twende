import os, re, sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path
import jwt
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from pwdlib import PasswordHash

BASE = Path(__file__).resolve().parent
DB_PATH = Path(os.getenv("TWENDE_DB_PATH", BASE / "twende.db"))
SECRET_KEY = os.getenv("TWENDE_SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("Define TWENDE_SECRET_KEY antes de iniciar a API.")
ALGORITHM = "HS256"
password_hash = PasswordHash.recommended()
bearer = HTTPBearer(auto_error=False)

app = FastAPI(title="TWENDE API", version="1.0.0")
app.add_middleware(
    CORSMiddleware, allow_origins=["http://localhost:8081", "http://localhost:8082",
    "http://127.0.0.1:8081", "http://127.0.0.1:8082"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)

def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with db() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS users(
          id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
          username TEXT NOT NULL COLLATE NOCASE UNIQUE,
          identifier TEXT NOT NULL COLLATE NOCASE UNIQUE,
          password_hash TEXT NOT NULL, created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS posts(
          id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL,
          body TEXT NOT NULL, created_at TEXT NOT NULL,
          FOREIGN KEY(user_id) REFERENCES users(id)
        );
        CREATE TABLE IF NOT EXISTS likes(
          user_id INTEGER NOT NULL, post_id INTEGER NOT NULL,
          PRIMARY KEY(user_id, post_id),
          FOREIGN KEY(user_id) REFERENCES users(id),
          FOREIGN KEY(post_id) REFERENCES posts(id)
        );
        """)
init_db()

class RegisterData(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    username: str = Field(min_length=3, max_length=30, pattern=r"^[A-Za-z0-9_.]+$")
    identifier: str = Field(min_length=5, max_length=100)
    password: str = Field(min_length=8, max_length=128)

class LoginData(BaseModel):
    identifier: str
    password: str

class PostData(BaseModel):
    body: str = Field(min_length=1, max_length=2000)

def normalize_identifier(value: str) -> str:
    value = value.strip()
    if "@" in value:
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
            raise HTTPException(400, "Endereço de email inválido.")
        return value.lower()
    phone = re.sub(r"[\s()-]", "", value)
    if not re.fullmatch(r"\+?[0-9]{8,15}", phone):
        raise HTTPException(400, "Número de telefone inválido.")
    return phone

def public_user(row):
    return {"id": row["id"], "name": row["name"], "username": row["username"]}

def issue_token(user_id: int):
    exp = datetime.now(timezone.utc) + timedelta(hours=24)
    return jwt.encode({"sub": str(user_id), "exp": exp}, SECRET_KEY, algorithm=ALGORITHM)

def current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer)):
    if not credentials:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Autenticação necessária.")
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sessão inválida ou expirada.")
    with db() as c:
        row = c.execute("SELECT id,name,username,identifier FROM users WHERE id=?", (user_id,)).fetchone()
    if not row:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Utilizador não encontrado.")
    return dict(row)

@app.get("/")
def home():
    return {"application": "TWENDE", "status": "online", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/auth/register", status_code=201)
def register(data: RegisterData):
    identifier = normalize_identifier(data.identifier)
    with db() as c:
        try:
            cur = c.execute(
                "INSERT INTO users(name,username,identifier,password_hash,created_at) VALUES(?,?,?,?,?)",
                (data.name.strip(), data.username.strip(), identifier,
                 password_hash.hash(data.password), datetime.now(timezone.utc).isoformat())
            )
            row = c.execute("SELECT id,name,username FROM users WHERE id=?", (cur.lastrowid,)).fetchone()
        except sqlite3.IntegrityError:
            raise HTTPException(409, "Nome de utilizador ou email/telefone já utilizado.")
    return {"access_token": issue_token(row["id"]), "token_type": "bearer", "user": public_user(row)}

@app.post("/auth/login")
def login(data: LoginData):
    identifier = normalize_identifier(data.identifier)
    with db() as c:
        row = c.execute("SELECT * FROM users WHERE identifier=?", (identifier,)).fetchone()
    if not row or not password_hash.verify(data.password, row["password_hash"]):
        raise HTTPException(401, "Credenciais incorretas.")
    return {"access_token": issue_token(row["id"]), "token_type": "bearer", "user": public_user(row)}

@app.get("/auth/me")
def me(user=Depends(current_user)):
    return {"id": user["id"], "name": user["name"], "username": user["username"]}

@app.get("/posts")
def list_posts(user=Depends(current_user)):
    with db() as c:
        rows = c.execute("""
          SELECT p.id,p.body,p.created_at,u.id user_id,u.name,u.username,
          EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) liked,
          (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) like_count
          FROM posts p JOIN users u ON u.id=p.user_id
          ORDER BY p.id DESC LIMIT 100
        """, (user["id"],)).fetchall()
    return [dict(r) for r in rows]

@app.post("/posts", status_code=201)
def create_post(data: PostData, user=Depends(current_user)):
    body = data.body.strip()
    if not body:
        raise HTTPException(400, "A publicação não pode estar vazia.")
    with db() as c:
        cur = c.execute("INSERT INTO posts(user_id,body,created_at) VALUES(?,?,?)",
                        (user["id"], body, datetime.now(timezone.utc).isoformat()))
        row = c.execute("""
          SELECT p.id,p.body,p.created_at,u.id user_id,u.name,u.username,
          0 liked,0 like_count FROM posts p JOIN users u ON u.id=p.user_id WHERE p.id=?
        """, (cur.lastrowid,)).fetchone()
    return dict(row)

@app.post("/posts/{post_id}/like")
def toggle_like(post_id: int, user=Depends(current_user)):
    with db() as c:
        exists = c.execute("SELECT 1 FROM posts WHERE id=?", (post_id,)).fetchone()
        if not exists:
            raise HTTPException(404, "Publicação não encontrada.")
        liked = c.execute("SELECT 1 FROM likes WHERE user_id=? AND post_id=?",
                          (user["id"], post_id)).fetchone()
        if liked:
            c.execute("DELETE FROM likes WHERE user_id=? AND post_id=?", (user["id"], post_id))
        else:
            c.execute("INSERT INTO likes(user_id,post_id) VALUES(?,?)", (user["id"], post_id))
        count = c.execute("SELECT COUNT(*) n FROM likes WHERE post_id=?", (post_id,)).fetchone()["n"]
    return {"liked": not bool(liked), "like_count": count}
