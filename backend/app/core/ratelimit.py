import hashlib
import os
import time
from collections import deque
from datetime import date

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.core.config import settings  # noqa: F401  (makes sure .env is loaded first)

WINDOW_SECONDS = 60


def _int_env(name: str, default: int) -> int:
    try:
        return int(os.getenv(name, str(default)))
    except ValueError:
        return default


class SlidingWindow:
    """Allows at most `limit` hits per key in any rolling 60 seconds."""

    def __init__(self, limit: int) -> None:
        self.limit = limit
        self.hits: dict[str, deque] = {}

    def retry_after(self, key: str, now: float) -> int:
        """0 if the key may proceed, otherwise seconds until it may."""
        q = self.hits.get(key)
        if not q:
            return 0
        while q and now - q[0] > WINDOW_SECONDS:
            q.popleft()
        if len(q) < self.limit:
            return 0
        return int(WINDOW_SECONDS - (now - q[0])) + 1

    def record(self, key: str, now: float) -> None:
        self.hits.setdefault(key, deque()).append(now)

    def prune(self, now: float) -> None:
        stale = [k for k, q in self.hits.items() if not q or now - q[-1] > WINDOW_SECONDS]
        for k in stale:
            del self.hits[k]


class DailyCounter:
    """One shared counter that resets when the calendar day changes."""

    def __init__(self, limit: int) -> None:
        self.limit = limit
        self.day = date.today()
        self.count = 0

    def full(self) -> bool:
        today = date.today()
        if today != self.day:
            self.day, self.count = today, 0
        return self.count >= self.limit

    def add(self) -> None:
        self.count += 1


def install_rate_limit(app: FastAPI) -> None:
    per_user = _int_env("CHAT_RATE_PER_MINUTE", 12)
    per_ip = _int_env("CHAT_IP_RATE_PER_MINUTE", 30)
    daily = _int_env("CHAT_DAILY_LIMIT", 300)

    users = SlidingWindow(per_user)
    ips = SlidingWindow(per_ip)
    total = DailyCounter(daily)
    state = {"n": 0}

    def reject(message: str, wait: int) -> JSONResponse:
        return JSONResponse(
            status_code=429,
            content={"detail": message},
            headers={"Retry-After": str(max(wait, 1))},
        )

    @app.middleware("http")
    async def limit_chat(request: Request, call_next):
        if request.method != "POST" or request.url.path != "/api/chat":
            return await call_next(request)

        now = time.monotonic()
        ip = request.client.host if request.client else "unknown"
        token = request.cookies.get("access_token")
        user_key = hashlib.sha256(token.encode()).hexdigest()[:16] if token else None

        if total.full():
            return reject("MARTHA has reached its daily question limit. Please try again tomorrow.", 3600)

        wait = ips.retry_after(ip, now)
        if wait:
            return reject("Too many requests from your network. Please wait a moment and try again.", wait)

        if user_key:
            wait = users.retry_after(user_key, now)
            if wait:
                return reject("You're sending messages too quickly. Please wait a moment and try again.", wait)
            users.record(user_key, now)

        ips.record(ip, now)
        total.add()

        state["n"] += 1
        if state["n"] % 500 == 0:  # keep memory bounded
            users.prune(now)
            ips.prune(now)

        return await call_next(request)
