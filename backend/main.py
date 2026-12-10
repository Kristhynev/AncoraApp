from __future__ import annotations

import hashlib
import hmac
import json
import logging
import os
import re
import secrets
import string
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Integer, String, Text, create_engine, delete, func, select, update
from sqlalchemy.dialects.postgresql import JSONB, insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")
load_dotenv(ROOT / ".env.local")
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("ancora")

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL não foi configurada.")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

SESSION_COOKIE = "ancora_session"
SESSION_MAX_AGE = 60 * 60 * 24 * 30
GUEST_SESSION_AGE = 60 * 60 * 24 * 7
DAY_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")
CHECKIN_TAGS = {
    "Trabalho", "Sono", "Pessoas", "Corpo", "Mente", "Rotina", "Solidão",
    "Natureza", "Família", "Descanso",
}
ANCHOR_CATEGORIES = {"Pessoas", "Lugares", "Lembretes", "Pequenas coisas"}
TONES = {"sage", "clay", "sky", "sand"}
ACCENTS = {"ink", "ocean", "forest", "berry", "plum", "copper"}
GUARDIANS = {"musico", "filosofo", "paladino", "espiao"}


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str | None] = mapped_column("password_hash", Text, nullable=True)
    google_sub: Mapped[str | None] = mapped_column(String(255))
    accent: Mapped[str] = mapped_column(String(24), nullable=False, default="ink")
    low_energy: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    guardian: Mapped[str] = mapped_column(String(24), nullable=False, default="musico")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


Index("users_google_sub_idx", User.google_sub, unique=True, postgresql_where=User.google_sub.is_not(None))


class AuthSession(Base):
    __tablename__ = "auth_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class AppMeta(Base):
    __tablename__ = "app_meta"

    key: Mapped[str] = mapped_column(String(64), primary_key=True)
    value: Mapped[str] = mapped_column(Text, nullable=False)


class Checkin(Base):
    __tablename__ = "checkins"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    day: Mapped[str] = mapped_column(String(10), nullable=False)
    mood: Mapped[int] = mapped_column(Integer, nullable=False)
    energy: Mapped[int] = mapped_column(Integer, nullable=False)
    tags: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list)
    note: Mapped[str | None] = mapped_column(Text)
    is_sample: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


Index("checkins_user_day_idx", Checkin.user_id, Checkin.day, unique=True)


class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    day: Mapped[str] = mapped_column(String(10), nullable=False)
    prompt: Mapped[str | None] = mapped_column(Text)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    mood: Mapped[int | None] = mapped_column(Integer)
    is_sample: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class Anchor(Base):
    __tablename__ = "anchors"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(40), nullable=False, default="Lembretes")
    tone: Mapped[str] = mapped_column(String(20), nullable=False, default="sage")
    favorite: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_sample: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class BreathingSession(Base):
    __tablename__ = "breathing_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    technique: Mapped[str] = mapped_column(String(40), nullable=False)
    seconds: Mapped[int] = mapped_column(Integer, nullable=False)
    is_sample: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    phone: Mapped[str] = mapped_column(String(30), nullable=False)
    relationship: Mapped[str | None] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_schema() -> None:
    Base.metadata.create_all(engine)
    with engine.begin() as connection:
        connection.exec_driver_sql("ALTER TABLE users ADD COLUMN IF NOT EXISTS accent varchar(24) NOT NULL DEFAULT 'ink'")
        connection.exec_driver_sql("ALTER TABLE users ADD COLUMN IF NOT EXISTS low_energy boolean NOT NULL DEFAULT false")
        connection.exec_driver_sql("ALTER TABLE users ADD COLUMN IF NOT EXISTS guardian varchar(24) NOT NULL DEFAULT 'musico'")
        connection.exec_driver_sql("ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub varchar(255)")
        connection.exec_driver_sql("ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL")
        connection.exec_driver_sql("ALTER TABLE checkins ADD COLUMN IF NOT EXISTS user_id integer REFERENCES users(id) ON DELETE CASCADE")
        connection.exec_driver_sql("ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS user_id integer REFERENCES users(id) ON DELETE CASCADE")
        connection.exec_driver_sql("ALTER TABLE anchors ADD COLUMN IF NOT EXISTS user_id integer REFERENCES users(id) ON DELETE CASCADE")
        connection.exec_driver_sql("ALTER TABLE breathing_sessions ADD COLUMN IF NOT EXISTS user_id integer REFERENCES users(id) ON DELETE CASCADE")
        connection.exec_driver_sql("ALTER TABLE breathing_sessions ADD COLUMN IF NOT EXISTS is_sample boolean NOT NULL DEFAULT false")
        connection.exec_driver_sql("ALTER TABLE checkins DROP CONSTRAINT IF EXISTS checkins_day_unique")
        connection.exec_driver_sql("DROP INDEX IF EXISTS checkins_day_unique")
        connection.exec_driver_sql("CREATE UNIQUE INDEX IF NOT EXISTS checkins_user_day_idx ON checkins(user_id, day)")
        connection.exec_driver_sql("CREATE TABLE IF NOT EXISTS emergency_contacts (id serial PRIMARY KEY, user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE, name varchar(80) NOT NULL, phone varchar(30) NOT NULL, relationship varchar(40), created_at timestamptz NOT NULL DEFAULT now())")
        connection.exec_driver_sql("CREATE TABLE IF NOT EXISTS chat_messages (id serial PRIMARY KEY, user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE, role varchar(20) NOT NULL, body text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())")
        connection.exec_driver_sql("CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub_idx ON users(google_sub) WHERE google_sub IS NOT NULL")


def token_digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def make_password_hash(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1, dklen=64)
    return f"scrypt${salt}${digest.hex()}"


def check_password(password: str, stored: str | None) -> bool:
    if not stored:
        return False
    parts = stored.split("$")
    if len(parts) != 3 or parts[0] != "scrypt":
        return False
    try:
        expected = bytes.fromhex(parts[2])
        actual = hashlib.scrypt(password.encode(), salt=parts[1].encode(), n=16384, r=8, p=1, dklen=64)
    except (ValueError, TypeError):
        return False
    return len(expected) == len(actual) and hmac.compare_digest(expected, actual)


def create_session(db: Session, user_id: int, lifetime: int = SESSION_MAX_AGE) -> str:
    token = secrets.token_urlsafe(32)
    db.add(AuthSession(
        user_id=user_id,
        token_hash=token_digest(token),
        expires_at=datetime.now(timezone.utc) + timedelta(seconds=lifetime),
    ))
    db.commit()
    return token


def set_session_cookie(response: Response, token: str, lifetime: int = SESSION_MAX_AGE) -> None:
    secure = os.getenv("COOKIE_SECURE", "").lower() == "true" or os.getenv("PUBLIC_BASE_URL", "").startswith("https://")
    same_site = "none" if os.getenv("FRONTEND_URL", "").strip() else "lax"
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=lifetime,
        httponly=True,
        secure=secure,
        samesite=same_site,
        path="/",
    )


def current_user(request: Request, db: Session) -> User | None:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        return None
    now = datetime.now(timezone.utc)
    record = db.execute(
        select(User)
        .join(AuthSession, AuthSession.user_id == User.id)
        .where(AuthSession.token_hash == token_digest(token), AuthSession.expires_at > now)
    ).scalar_one_or_none()
    return record


def require_user(request: Request, db: Session) -> User:
    user = current_user(request, db)
    if not user:
        raise HTTPException(status_code=401, detail="Faça login para continuar.")
    return user


def error(message: str) -> dict[str, str]:
    return {"error": message}


async def read_json(request: Request) -> dict[str, Any]:
    try:
        value = await request.json()
    except (ValueError, json.JSONDecodeError):
        raise HTTPException(status_code=400, detail="Dados inválidos.") from None
    if not isinstance(value, dict):
        raise HTTPException(status_code=400, detail="Dados inválidos.")
    return value


def local_day() -> str:
    return datetime.now().astimezone().date().isoformat()


def shift_day(day: str, delta: int) -> str:
    return (date.fromisoformat(day) + timedelta(days=delta)).isoformat()


SEED_ANCHORS = [
    ("Respirar antes de responder", "Uma inspiração longa já cria um espaço entre o que acontece e o que eu escolho fazer.", "Lembretes", "sage"),
    ("A conversa com a Ana", "Não preciso explicar tudo. Às vezes só ouvir 'eu estou aqui' já basta.", "Pessoas", "clay"),
    ("A varanda no fim da tarde", "O céu muda de cor devagar, sem pressa. Eu também posso.", "Lugares", "sky"),
    ("Café quente nas duas mãos", "Pequenos rituais devolvem o corpo para o presente.", "Pequenas coisas", "sand"),
]
SEED_MOODS = [2, 3, 2, 4, 3, 4, 4, 5, 4, 3, 4, 4]
SEED_ENERGY = [2, 3, 3, 4, 3, 4, 4, 5, 4, 3, 4, 5]
SEED_TAGS = [
    ["Trabalho", "Mente"], ["Sono", "Rotina"], ["Mente", "Corpo"], ["Pessoas", "Natureza"],
    ["Trabalho"], ["Descanso", "Corpo"], ["Rotina", "Mente"], ["Pessoas", "Família"],
    ["Natureza", "Descanso"], ["Trabalho", "Sono"], ["Corpo"], ["Descanso", "Pessoas"],
]
SEED_NOTES = [
    "Dia denso, mas consegui dar uma caminhada curta.", "Dormi melhor do que ontem.", None,
    "Uma conversa boa mudou o tom do dia.", None, "Precisei de mais pausas.", None,
    "Leve, daqueles dias que a gente quer guardar.", "Sol na janela pela manhã.", None,
    "Fiz uma coisa de cada vez.", None,
]


def seed_user(db: Session, user_id: int) -> None:
    key = f"seed_v1:{user_id}"
    inserted = db.execute(insert(AppMeta).values(key=key, value=datetime.now(timezone.utc).isoformat()).on_conflict_do_nothing())
    if not inserted.rowcount:
        db.rollback()
        return
    has_existing_data = any(
        db.scalar(select(model.id).where(model.user_id == user_id).limit(1))
        for model in (Checkin, JournalEntry, Anchor, BreathingSession)
    )
    if has_existing_data:
        db.commit()
        return
    today = local_day()
    db.add_all([
        Anchor(user_id=user_id, title=title, body=body, category=category, tone=tone, is_sample=True)
        for title, body, category, tone in SEED_ANCHORS
    ])
    db.add_all([
        Checkin(
            user_id=user_id,
            day=shift_day(today, index - 12),
            mood=mood,
            energy=SEED_ENERGY[index],
            tags=SEED_TAGS[index],
            note=SEED_NOTES[index],
            is_sample=True,
            created_at=datetime.now(timezone.utc) - timedelta(days=12 - index),
        )
        for index, mood in enumerate(SEED_MOODS)
    ])
    db.add_all([
        JournalEntry(user_id=user_id, day=shift_day(today, -3), prompt="O que foi leve hoje?", body="A chuva começou bem na hora em que eu fechei o computador. Fiquei na varanda ouvindo, sem fazer nada. Parece pouco, mas foi o bastante.", mood=4, is_sample=True),
        JournalEntry(user_id=user_id, day=shift_day(today, -7), prompt="O que você precisa soltar?", body="Preciso soltar a ideia de que preciso dar conta de tudo hoje. Amanhã também existe.", mood=3, is_sample=True),
        BreathingSession(user_id=user_id, technique="calma", seconds=114, is_sample=True),
        BreathingSession(user_id=user_id, technique="equilibrio", seconds=60, is_sample=True),
    ])
    db.commit()


def iso(value: datetime) -> str:
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.isoformat()


def build_state(db: Session, user_id: int) -> dict[str, list[dict[str, Any]]]:
    seed_user(db, user_id)
    checkins = db.scalars(select(Checkin).where(Checkin.user_id == user_id).order_by(Checkin.day.desc())).all()
    journals = db.scalars(select(JournalEntry).where(JournalEntry.user_id == user_id).order_by(JournalEntry.created_at.desc())).all()
    anchors = db.scalars(select(Anchor).where(Anchor.user_id == user_id).order_by(Anchor.created_at.desc())).all()
    sessions = db.scalars(select(BreathingSession).where(BreathingSession.user_id == user_id).order_by(BreathingSession.created_at.desc())).all()
    return {
        "checkins": [
            {"id": row.id, "day": row.day, "mood": row.mood, "energy": row.energy, "tags": row.tags or [], "note": row.note, "isSample": row.is_sample, "createdAt": iso(row.created_at)}
            for row in checkins
        ],
        "journal": [
            {"id": row.id, "day": row.day, "prompt": row.prompt, "body": row.body, "mood": row.mood, "isSample": row.is_sample, "createdAt": iso(row.created_at)}
            for row in journals
        ],
        "anchors": [
            {"id": row.id, "title": row.title, "body": row.body, "category": row.category, "tone": row.tone, "favorite": row.favorite, "isSample": row.is_sample, "createdAt": iso(row.created_at)}
            for row in anchors
        ],
        "sessions": [
            {"id": row.id, "technique": row.technique, "seconds": row.seconds, "isSample": row.is_sample, "createdAt": iso(row.created_at)}
            for row in sessions
        ],
    }


def user_payload(user: User) -> dict[str, Any]:
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "accent": user.accent,
        "lowEnergy": user.low_energy,
        "guardian": user.guardian,
    }


def guardian_reply(message: str, name: str) -> str:
    text = message.lower()
    greeting = name.strip().split()[0] if name.strip() else "Oi"
    if re.search(r"suicid|me matar|tirar a própria vida|não quero viver|machucar a mim", text):
        return f"{greeting}, sinto muito que isso esteja tão difícil agora. Eu sou um apoio virtual e não consigo atender uma emergência. Se você acha que pode se machucar ou está em perigo, ligue 192 ou 190 agora, ou peça a alguém de confiança para ficar com você. O CVV atende pelo 188. Você consegue chamar alguém para estar ao seu lado neste momento?"
    if re.search(r"viol[eê]ncia|amea[cç]a|agress[aã]o|abus[oa]|persegu", text):
        return f"{greeting}, obrigado por me contar. Você não precisa enfrentar isso sem apoio. Se estiver em perigo imediato, tente ir para um lugar seguro e ligue 190; mulheres podem ligar 180 para orientação. Há alguém seguro com quem você possa falar agora?"
    if re.search(r"p[aâ]nico|ansioso|ansiosa|medo|nervoso|nervosa|preocup", text):
        return f"{greeting}, parece que isso está trazendo bastante tensão. Não precisamos resolver tudo de uma vez. Se for confortável, sinta os pés no chão e solte o ar devagar; você também pode abrir Respirar no Âncora. O que está ocupando mais espaço na sua cabeça agora?"
    if re.search(r"triste|sozinho|sozinha|chorar|vazio|saudade|luto", text):
        return f"{greeting}, obrigado por dividir isso comigo. Sentir tudo isso pode ser muito solitário, mas você não precisa organizar os sentimentos antes de pedir companhia. Quer me contar o que mais está pesando, ou prefere pensar em alguém seguro para chamar?"
    if re.search(r"sono|cansad|energia|exaust", text):
        return f"{greeting}, parece que você está precisando de um pouco de cuidado e menos cobrança. Se ajudar, podemos reduzir o próximo passo ao mínimo: água, descanso ou avisar alguém que hoje está difícil. Qual dessas opções parece mais possível?"
    if re.search(r"obrigad|melhor|consegui|feliz|bom dia|boa tarde|boa noite", text):
        return f"{greeting}, fico contente que você tenha me contado. Mesmo uma mudança pequena merece ser percebida. O que você gostaria de guardar deste momento para lembrar depois?"
    return f"{greeting}, li com atenção o que você trouxe. Obrigado por confiar isso a este espaço. Não precisa resolver tudo agora. O que você mais gostaria de receber neste momento: ser ouvido, pensar num próximo passo ou só respirar um pouco?"


def public_origin(request: Request) -> str:
    return os.getenv("PUBLIC_BASE_URL", str(request.base_url).rstrip("/")).rstrip("/")


def frontend_home(query: dict[str, str] | None = None) -> str:
    params = {"_": secrets.token_hex(8)}
    if query:
        params.update(query)
    return f"{os.getenv('FRONTEND_URL', '').rstrip('/')}/?{urllib.parse.urlencode(params)}"


def auth_error_redirect(message: str) -> RedirectResponse:
    location = frontend_home({"authError": message})
    return RedirectResponse(location, status_code=303)


def google_json_request(url: str, payload: dict[str, str]) -> dict[str, Any]:
    body = urllib.parse.urlencode(payload).encode()
    request = urllib.request.Request(url, data=body, headers={"Content-Type": "application/x-www-form-urlencoded"}, method="POST")
    with urllib.request.urlopen(request, timeout=12) as result:
        parsed = json.loads(result.read())
    if not isinstance(parsed, dict):
        raise ValueError("Resposta inválida do provedor de login.")
    return parsed


app = FastAPI(title="Âncora API", docs_url=None, redoc_url=None)
frontend_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_ORIGINS", "").split(",")
    if origin.strip()
]
if frontend_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=frontend_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


@app.exception_handler(HTTPException)
async def http_error_response(request: Request, exception: HTTPException):
    return JSONResponse(
        status_code=exception.status_code,
        content=error(str(exception.detail)),
        headers=exception.headers,
    )


@app.on_event("startup")
def startup() -> None:
    ensure_schema()


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    db.execute(select(1))
    return {"ok": True}


@app.get("/api/auth/session")
def auth_session(request: Request, db: Session = Depends(get_db)):
    user = current_user(request, db)
    if not user:
        has_accounts = db.scalar(select(func.count(User.id))) or 0
        return {"user": None, "initialMode": "login" if has_accounts else "register"}
    return {"user": user_payload(user), "state": build_state(db, user.id)}


@app.post("/api/auth/register")
async def register(request: Request, response: Response, db: Session = Depends(get_db)):
    body = await read_json(request)
    name = body.get("name", "").strip()[:80] if isinstance(body.get("name"), str) else ""
    email = body.get("email", "").strip().lower() if isinstance(body.get("email"), str) else ""
    password = body.get("password", "") if isinstance(body.get("password"), str) else ""
    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Escreva seu nome para criar a conta.")
    if len(email) > 255 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        raise HTTPException(status_code=400, detail="Digite um e-mail válido.")
    if not 8 <= len(password) <= 128:
        raise HTTPException(status_code=400, detail="A senha precisa ter entre 8 e 128 caracteres.")
    if db.scalar(select(User.id).where(User.email == email)):
        raise HTTPException(status_code=409, detail="Este e-mail já tem uma conta. Faça login ou entre como visitante.")
    first_user = not bool(db.scalar(select(func.count(User.id))) or 0)
    user = User(name=name, email=email, password_hash=make_password_hash(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    if first_user:
        for model in (Checkin, JournalEntry, Anchor, BreathingSession):
            db.execute(update(model).where(model.user_id.is_(None)).values(user_id=user.id))
        db.commit()
    token = create_session(db, user.id)
    set_session_cookie(response, token)
    return {"ok": True, "user": user_payload(user)}


@app.post("/api/auth/login")
async def login(request: Request, response: Response, db: Session = Depends(get_db)):
    body = await read_json(request)
    identifier = body.get("email", "").strip().lower() if isinstance(body.get("email"), str) else ""
    password = body.get("password", "") if isinstance(body.get("password"), str) else ""
    if not identifier or len(identifier) > 255 or not password or len(password) > 128:
        raise HTTPException(status_code=400, detail="Confira seu e-mail/nome de usuário e senha.")
    if "@" in identifier:
        user = db.scalar(select(User).where(User.email == identifier))
    else:
        user = db.scalar(select(User).where(func.lower(User.name) == identifier))
    if not user or not check_password(password, user.password_hash):
        raise HTTPException(status_code=401, detail="E-mail/nome de usuário ou senha incorretos.")
    token = create_session(db, user.id)
    set_session_cookie(response, token)
    return {"ok": True, "user": user_payload(user)}


@app.get("/api/auth/guest")
def guest(request: Request, db: Session = Depends(get_db)):
    unique = secrets.token_hex(16)
    user = User(name="Visitante", email=f"visitante-{unique}@guest.ancora.invalid", password_hash=make_password_hash(secrets.token_urlsafe(32)))
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_session(db, user.id, GUEST_SESSION_AGE)
    if "application/json" in request.headers.get("accept", ""):
        result: Response = JSONResponse({"ok": True, "user": user_payload(user)})
    else:
        result = RedirectResponse(frontend_home(), status_code=303)
    set_session_cookie(result, token, GUEST_SESSION_AGE)
    return result


@app.post("/api/auth/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(SESSION_COOKIE)
    user = current_user(request, db)
    if token and user:
        if user.email.endswith("@guest.ancora.invalid"):
            db.delete(user)
        else:
            db.execute(delete(AuthSession).where(AuthSession.token_hash == token_digest(token)))
        db.commit()
    response.delete_cookie(
        SESSION_COOKIE,
        path="/",
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "").lower() == "true" or os.getenv("PUBLIC_BASE_URL", "").startswith("https://"),
        samesite="none" if os.getenv("FRONTEND_URL", "").strip() else "lax",
    )
    return {"ok": True}


@app.get("/api/auth/google/start")
def google_start(request: Request, response: Response):
    client_id = os.getenv("GOOGLE_CLIENT_ID", "")
    if not client_id:
        return auth_error_redirect("O login do Google ainda não foi configurado.")
    state = secrets.token_urlsafe(32)
    redirect_uri = os.getenv("GOOGLE_REDIRECT_URI", f"{public_origin(request)}/api/auth/google/callback")
    query = urllib.parse.urlencode({
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "prompt": "select_account",
    })
    response = RedirectResponse(f"https://accounts.google.com/o/oauth2/v2/auth?{query}", status_code=302)
    secure = public_origin(request).startswith("https://")
    response.set_cookie("ancora_google_state", state, max_age=600, httponly=True, secure=secure, samesite="lax", path="/")
    return response


@app.get("/api/auth/google/callback")
def google_callback(request: Request, db: Session = Depends(get_db)):
    state = request.query_params.get("state", "")
    expected_state = request.cookies.get("ancora_google_state", "")
    if not state or not expected_state or not hmac.compare_digest(state, expected_state):
        return auth_error_redirect("Não foi possível validar o login do Google.")
    code = request.query_params.get("code", "")
    client_id = os.getenv("GOOGLE_CLIENT_ID", "")
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "")
    if not code or not client_id or not client_secret:
        return auth_error_redirect("O login do Google não foi concluído.")
    redirect_uri = os.getenv("GOOGLE_REDIRECT_URI", f"{public_origin(request)}/api/auth/google/callback")
    try:
        token_data = google_json_request("https://oauth2.googleapis.com/token", {
            "code": code,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code",
        })
        access_token = token_data.get("access_token")
        if not isinstance(access_token, str):
            raise ValueError("O provedor não retornou um token.")
        profile_request = urllib.request.Request(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        with urllib.request.urlopen(profile_request, timeout=12) as result:
            profile = json.loads(result.read())
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, ValueError, json.JSONDecodeError):
        logger.exception("Falha na autenticação Google")
        return auth_error_redirect("Não foi possível validar sua conta do Google.")
    if not isinstance(profile, dict) or profile.get("verified_email") is not True:
        return auth_error_redirect("Use uma conta Google com e-mail verificado.")
    google_sub = profile.get("id")
    email = profile.get("email")
    name = profile.get("name") or profile.get("given_name")
    if not isinstance(google_sub, str) or not isinstance(email, str) or not isinstance(name, str):
        return auth_error_redirect("O Google não retornou os dados necessários.")
    email = email.strip().lower()
    user = db.scalar(select(User).where(User.google_sub == google_sub))
    if not user:
        user = db.scalar(select(User).where(User.email == email))
        if user and user.google_sub and user.google_sub != google_sub:
            return auth_error_redirect("Este e-mail está vinculado a outra conta.")
        if user:
            user.google_sub = google_sub
        else:
            user = User(name=name[:80], email=email[:255], google_sub=google_sub)
            db.add(user)
    db.commit()
    db.refresh(user)
    token = create_session(db, user.id)
    destination = RedirectResponse(frontend_home(), status_code=303)
    set_session_cookie(destination, token)
    destination.delete_cookie("ancora_google_state", path="/")
    return destination


@app.get("/api/state")
def state(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    return build_state(db, user.id)


@app.post("/api/checkins")
async def create_checkin(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    day = body.get("day")
    mood, energy = body.get("mood"), body.get("energy")
    try:
        if not isinstance(day, str) or not DAY_PATTERN.fullmatch(day):
            raise ValueError
        date.fromisoformat(day)
        mood, energy = int(mood), int(energy)
    except (ValueError, TypeError):
        raise HTTPException(status_code=400, detail="Check-in inválido.") from None
    if not 1 <= mood <= 5 or not 1 <= energy <= 5:
        raise HTTPException(status_code=400, detail="Check-in inválido.")
    tags = [tag for tag in body.get("tags", []) if isinstance(tag, str) and tag in CHECKIN_TAGS][:8] if isinstance(body.get("tags"), list) else []
    note = body.get("note", "").strip()[:800] if isinstance(body.get("note"), str) else None
    existing = db.scalar(select(Checkin).where(Checkin.user_id == user.id, Checkin.day == day))
    if existing:
        existing.mood, existing.energy, existing.tags, existing.note, existing.is_sample = mood, energy, tags, note, False
        existing.created_at = datetime.now(timezone.utc)
        row = existing
    else:
        row = Checkin(user_id=user.id, day=day, mood=mood, energy=energy, tags=tags, note=note)
        db.add(row)
    db.commit()
    db.refresh(row)
    return {"ok": True, "id": row.id}


@app.delete("/api/checkins/{item_id}")
def delete_checkin(item_id: int, request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    db.execute(delete(Checkin).where(Checkin.id == item_id, Checkin.user_id == user.id))
    db.commit()
    return {"ok": True}


@app.post("/api/journal")
async def create_journal(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    text = body.get("body", "").strip() if isinstance(body.get("body"), str) else ""
    if len(text) < 2:
        raise HTTPException(status_code=400, detail="Escreva um pouco mais.")
    prompt = body.get("prompt", "")[:200] if isinstance(body.get("prompt"), str) else None
    mood_value = body.get("mood")
    mood = mood_value if isinstance(mood_value, int) and not isinstance(mood_value, bool) and 1 <= mood_value <= 5 else None
    day_value = body.get("day")
    day = day_value if isinstance(day_value, str) and DAY_PATTERN.fullmatch(day_value) else local_day()
    row = JournalEntry(user_id=user.id, day=day, prompt=prompt, body=text[:5000], mood=mood)
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"ok": True, "id": row.id}


@app.delete("/api/journal/{item_id}")
def delete_journal(item_id: int, request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    db.execute(delete(JournalEntry).where(JournalEntry.id == item_id, JournalEntry.user_id == user.id))
    db.commit()
    return {"ok": True}


@app.post("/api/anchors")
async def create_anchor(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    title = body.get("title", "").strip() if isinstance(body.get("title"), str) else ""
    text = body.get("body", "").strip() if isinstance(body.get("body"), str) else ""
    if not title or not text:
        raise HTTPException(status_code=400, detail="Preencha título e lembrete.")
    requested_category = body.get("category")
    category = requested_category if isinstance(requested_category, str) and requested_category in ANCHOR_CATEGORIES else "Lembretes"
    requested_tone = body.get("tone")
    tone = requested_tone if isinstance(requested_tone, str) and requested_tone in TONES else "sage"
    row = Anchor(user_id=user.id, title=title[:120], body=text[:1000], category=category, tone=tone)
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"ok": True, "id": row.id}


@app.patch("/api/anchors/{item_id}")
async def update_anchor(item_id: int, request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    if not isinstance(body.get("favorite"), bool):
        raise HTTPException(status_code=400, detail="Dado inválido.")
    db.execute(update(Anchor).where(Anchor.id == item_id, Anchor.user_id == user.id).values(favorite=body["favorite"]))
    db.commit()
    return {"ok": True}


@app.delete("/api/anchors/{item_id}")
def delete_anchor(item_id: int, request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    db.execute(delete(Anchor).where(Anchor.id == item_id, Anchor.user_id == user.id))
    db.commit()
    return {"ok": True}


@app.post("/api/sessions")
async def create_breathing_session(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    technique = body.get("technique", "")[:40] if isinstance(body.get("technique"), str) else ""
    try:
        seconds = float(body.get("seconds"))
    except (TypeError, ValueError):
        seconds = 0
    if not technique or not 5 <= seconds <= 3600:
        raise HTTPException(status_code=400, detail="Sessão inválida.")
    row = BreathingSession(user_id=user.id, technique=technique, seconds=round(seconds))
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"ok": True, "id": row.id}


@app.delete("/api/samples")
def delete_samples(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    for model in (Checkin, JournalEntry, Anchor, BreathingSession):
        db.execute(delete(model).where(model.user_id == user.id, model.is_sample.is_(True)))
    db.commit()
    return {"ok": True}


@app.patch("/api/preferences")
async def update_preferences(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    values: dict[str, Any] = {}
    if "accent" in body:
        if not isinstance(body["accent"], str) or body["accent"] not in ACCENTS:
            raise HTTPException(status_code=400, detail="Cor inválida.")
        values["accent"] = body["accent"]
    if "lowEnergy" in body:
        if not isinstance(body["lowEnergy"], bool):
            raise HTTPException(status_code=400, detail="Modo inválido.")
        values["low_energy"] = body["lowEnergy"]
    if "guardian" in body:
        if not isinstance(body["guardian"], str) or body["guardian"] not in GUARDIANS:
            raise HTTPException(status_code=400, detail="Personagem inválido.")
        values["guardian"] = body["guardian"]
    if not values:
        raise HTTPException(status_code=400, detail="Nenhuma preferência enviada.")
    db.execute(update(User).where(User.id == user.id).values(**values))
    db.commit()
    return {
        "ok": True,
        **({"accent": values["accent"]} if "accent" in values else {}),
        **({"lowEnergy": values["low_energy"]} if "low_energy" in values else {}),
        **({"guardian": values["guardian"]} if "guardian" in values else {}),
    }


@app.patch("/api/profile")
async def update_profile(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    values: dict[str, Any] = {}

    if "name" in body:
        name = body["name"]
        if not isinstance(name, str) or not 2 <= len(name.strip()) <= 80:
            raise HTTPException(status_code=400, detail="O nome deve ter entre 2 e 80 caracteres.")
        name = name.strip()
        if name != user.name:
            values["name"] = name

    email = user.email
    if "email" in body:
        email = body["email"]
        if not isinstance(email, str):
            raise HTTPException(status_code=400, detail="Digite um e-mail válido.")
        email = email.strip().lower()
        if len(email) > 255 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            raise HTTPException(status_code=400, detail="Digite um e-mail válido.")

    email_changed = email != user.email
    if email_changed or "newPassword" in body:
        current_password = body.get("currentPassword")
        if not isinstance(current_password, str) or not check_password(current_password, user.password_hash):
            raise HTTPException(status_code=401, detail="Confira sua senha atual para alterar os dados da conta.")

    if email_changed:
        if db.scalar(select(User.id).where(User.email == email, User.id != user.id)):
            raise HTTPException(status_code=409, detail="Este e-mail já está em uso.")
        values["email"] = email

    if "newPassword" in body:
        new_password = body["newPassword"]
        if not isinstance(new_password, str) or not 8 <= len(new_password) <= 128:
            raise HTTPException(status_code=400, detail="A nova senha precisa ter entre 8 e 128 caracteres.")
        values["password_hash"] = make_password_hash(new_password)

    if not values:
        raise HTTPException(status_code=400, detail="Nenhuma alteração foi enviada.")

    for field, value in values.items():
        setattr(user, field, value)
    try:
        db.commit()
    except IntegrityError as exception:
        db.rollback()
        raise HTTPException(status_code=409, detail="Este e-mail já está em uso.") from exception
    db.refresh(user)
    return {"ok": True, "user": user_payload(user)}


@app.get("/api/contacts")
def contacts(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    rows = db.scalars(select(EmergencyContact).where(EmergencyContact.user_id == user.id).order_by(EmergencyContact.created_at.desc())).all()
    return {"contacts": [
        {"id": row.id, "name": row.name, "phone": row.phone, "relationship": row.relationship, "createdAt": iso(row.created_at)}
        for row in rows
    ]}


@app.post("/api/contacts", status_code=201)
async def create_contact(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    name = body.get("name", "").strip()[:80] if isinstance(body.get("name"), str) else ""
    phone = body.get("phone", "").strip() if isinstance(body.get("phone"), str) else ""
    phone = "".join(char for char in phone if char in string.digits + "+ ()-")[:30]
    relationship = body.get("relationship", "").strip()[:40] if isinstance(body.get("relationship"), str) else None
    if len(name) < 2 or len(re.sub(r"\D", "", phone)) < 8:
        raise HTTPException(status_code=400, detail="Informe um nome e um telefone válido.")
    row = EmergencyContact(user_id=user.id, name=name, phone=phone, relationship=relationship or None)
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"ok": True, "contact": {"id": row.id, "name": row.name, "phone": row.phone, "relationship": row.relationship}}


@app.delete("/api/contacts/{item_id}")
def delete_contact(item_id: int, request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    db.execute(delete(EmergencyContact).where(EmergencyContact.id == item_id, EmergencyContact.user_id == user.id))
    db.commit()
    return {"ok": True}


@app.get("/api/chat")
def get_chat(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    rows = db.scalars(
        select(ChatMessage).where(ChatMessage.user_id == user.id).order_by(ChatMessage.created_at.desc()).limit(50)
    ).all()
    rows.reverse()
    return {"messages": [
        {"id": row.id, "role": row.role, "body": row.body, "createdAt": iso(row.created_at)}
        for row in rows
    ]}


@app.post("/api/chat", status_code=201)
async def send_chat(request: Request, db: Session = Depends(get_db)):
    user = require_user(request, db)
    body = await read_json(request)
    message = body.get("message", "").strip()[:1000] if isinstance(body.get("message"), str) else ""
    if not message:
        raise HTTPException(status_code=400, detail="Escreva uma mensagem.")
    user_message = ChatMessage(user_id=user.id, role="user", body=message)
    assistant_message = ChatMessage(user_id=user.id, role="guardian", body=guardian_reply(message, user.name))
    db.add_all([user_message, assistant_message])
    db.commit()
    db.refresh(user_message)
    db.refresh(assistant_message)
    return {"messages": [
        {"id": user_message.id, "role": "user", "body": user_message.body, "createdAt": iso(user_message.created_at)},
        {"id": assistant_message.id, "role": "guardian", "body": assistant_message.body, "createdAt": iso(assistant_message.created_at)},
    ]}


dist_dir = ROOT / "dist"
assets_dir = dist_dir / "assets"
if assets_dir.is_dir():
    app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")


@app.get("/{path:path}")
def frontend(path: str):
    if path == "api" or path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Rota não encontrada.")
    target = (dist_dir / path).resolve()
    if target.is_relative_to(dist_dir.resolve()) and target.is_file():
        return FileResponse(target)
    index = dist_dir / "index.html"
    if index.is_file():
        return FileResponse(index)
    raise HTTPException(status_code=404, detail="Frontend ainda não compilado. Execute npm run build.")
