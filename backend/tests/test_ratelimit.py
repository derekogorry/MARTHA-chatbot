from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.ratelimit import install_rate_limit


def make_client(monkeypatch, **env) -> TestClient:
    base = {"CHAT_RATE_PER_MINUTE": "100", "CHAT_IP_RATE_PER_MINUTE": "100", "CHAT_DAILY_LIMIT": "1000"}
    for key, value in {**base, **env}.items():
        monkeypatch.setenv(key, value)

    app = FastAPI()

    @app.post("/api/chat")
    def chat():
        return {"ok": True}

    @app.post("/api/auth/login")
    def login():
        return {"ok": True}

    install_rate_limit(app)
    return TestClient(app)


def as_user(name: str) -> dict:
    return {"Cookie": f"access_token={name}"}


def test_signed_in_session_is_limited_per_minute(monkeypatch):
    client = make_client(monkeypatch, CHAT_RATE_PER_MINUTE="3")
    for _ in range(3):
        assert client.post("/api/chat", headers=as_user("alice")).status_code == 200
    blocked = client.post("/api/chat", headers=as_user("alice"))
    assert blocked.status_code == 429
    assert int(blocked.headers["Retry-After"]) >= 1
    assert "too quickly" in blocked.json()["detail"]


def test_one_users_limit_does_not_affect_another(monkeypatch):
    client = make_client(monkeypatch, CHAT_RATE_PER_MINUTE="1")
    assert client.post("/api/chat", headers=as_user("alice")).status_code == 200
    assert client.post("/api/chat", headers=as_user("alice")).status_code == 429
    assert client.post("/api/chat", headers=as_user("bob")).status_code == 200


def test_guests_are_limited_by_ip(monkeypatch):
    client = make_client(monkeypatch, CHAT_IP_RATE_PER_MINUTE="2")
    assert client.post("/api/chat").status_code == 200
    assert client.post("/api/chat").status_code == 200
    assert client.post("/api/chat").status_code == 429


def test_fake_cookies_cannot_dodge_the_ip_limit(monkeypatch):
    client = make_client(monkeypatch, CHAT_IP_RATE_PER_MINUTE="2")
    assert client.post("/api/chat", headers=as_user("fake1")).status_code == 200
    assert client.post("/api/chat", headers=as_user("fake2")).status_code == 200
    assert client.post("/api/chat", headers=as_user("fake3")).status_code == 429


def test_daily_cap_is_global(monkeypatch):
    client = make_client(monkeypatch, CHAT_DAILY_LIMIT="2")
    assert client.post("/api/chat", headers=as_user("a")).status_code == 200
    assert client.post("/api/chat", headers=as_user("b")).status_code == 200
    blocked = client.post("/api/chat", headers=as_user("c"))
    assert blocked.status_code == 429
    assert "daily" in blocked.json()["detail"]


def test_other_endpoints_are_not_limited(monkeypatch):
    client = make_client(monkeypatch, CHAT_IP_RATE_PER_MINUTE="1", CHAT_DAILY_LIMIT="1")
    for _ in range(10):
        assert client.post("/api/auth/login").status_code == 200
