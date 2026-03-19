# Telegram MCP Server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Telegram MCP server that enables bidirectional communication between Claude Code and Telegram, with a persistent bot daemon and per-project MCP registration.

**Architecture:** Two-process split — a Telegram Bot daemon (always running, long-polling) communicates with an MCP Server (spawned by Claude Code) through a shared SQLite database. The bot stores incoming Telegram messages as instructions, and polls for outgoing notifications to send.

**Tech Stack:** Python 3.11+, `mcp` SDK, `python-telegram-bot`, `aiosqlite`, `python-dotenv`, SQLite (WAL mode)

**Spec:** `docs/superpowers/specs/2026-03-20-telegram-mcp-design.md`

---

## File Structure

```
~/Workplace/claude-playground/telegram-mcp/
├── pyproject.toml                 ← Project metadata, dependencies
├── .env.example                   ← Template for .env
├── .gitignore                     ← Ignore .env, data/, logs/, .venv/
├── src/
│   ├── db.py                      ← SQLite connection, schema init, shared queries
│   ├── models.py                  ← Dataclass definitions for Instruction/Notification
│   ├── mcp_server.py              ← MCP Server with 3 tools
│   └── bot.py                     ← Telegram Bot daemon
├── tests/
│   ├── test_db.py                 ← DB module tests
│   ├── test_models.py             ← Model tests
│   ├── test_mcp_server.py         ← MCP tool logic tests
│   └── test_bot.py                ← Bot logic tests
├── data/                          ← SQLite DB (auto-created, gitignored)
└── logs/                          ← Bot logs (auto-created, gitignored)
```

---

### Task 1: Project Scaffolding

**Files:**
- Create: `~/Workplace/claude-playground/telegram-mcp/pyproject.toml`
- Create: `~/Workplace/claude-playground/telegram-mcp/.gitignore`
- Create: `~/Workplace/claude-playground/telegram-mcp/.env.example`

- [ ] **Step 1: Create project directory**

```bash
mkdir -p ~/Workplace/claude-playground/telegram-mcp/{src,tests,data,logs}
touch ~/Workplace/claude-playground/telegram-mcp/src/__init__.py
touch ~/Workplace/claude-playground/telegram-mcp/tests/__init__.py
```

- [ ] **Step 2: Create pyproject.toml**

```toml
[project]
name = "telegram-mcp"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
    "mcp>=1.0.0",
    "python-telegram-bot>=21.0",
    "aiosqlite>=0.20.0",
    "python-dotenv>=1.0.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.0",
    "pytest-asyncio>=0.23",
]

[tool.setuptools.packages.find]
where = ["."]

[tool.pytest.ini_options]
asyncio_mode = "auto"
```

- [ ] **Step 3: Create .gitignore**

```
.env
.venv/
data/
logs/
__pycache__/
*.pyc
```

- [ ] **Step 4: Create .env.example**

```env
TELEGRAM_BOT_TOKEN=your-bot-token-here
ALLOWED_CHAT_IDS=-100123456,-100789012
```

- [ ] **Step 5: Create venv and install dependencies**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
python3 -m venv .venv
.venv/bin/pip install -e ".[dev]"
```

- [ ] **Step 6: Init git and commit**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
git init
git add pyproject.toml .gitignore .env.example
git commit -m "chore: scaffold telegram-mcp project"
```

---

### Task 2: Data Models

**Files:**
- Create: `~/Workplace/claude-playground/telegram-mcp/src/models.py`
- Create: `~/Workplace/claude-playground/telegram-mcp/tests/test_models.py`

- [ ] **Step 1: Write tests for models**

```python
# tests/test_models.py
from src.models import Instruction, Notification

def test_instruction_from_row():
    row = (1, "chat123", "do something", "2026-03-20 10:00:00", None, "pending")
    inst = Instruction.from_row(row)
    assert inst.id == 1
    assert inst.chat_id == "chat123"
    assert inst.message == "do something"
    assert inst.status == "pending"
    assert inst.read_at is None

def test_notification_creation():
    notif = Notification(
        chat_id="chat123",
        project_name="soccer",
        message="task done",
        type="milestone",
    )
    assert notif.chat_id == "chat123"
    assert notif.project_name == "soccer"
    assert notif.type == "milestone"
    assert notif.id is None
    assert notif.sent_at is None
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/test_models.py -v
```
Expected: FAIL — `ModuleNotFoundError: No module named 'src.models'`

- [ ] **Step 3: Implement models**

```python
# src/models.py
from dataclasses import dataclass, field
from typing import Optional

@dataclass
class Instruction:
    id: Optional[int]
    chat_id: str
    message: str
    created_at: str
    read_at: Optional[str]
    status: str  # pending / read / done

    @classmethod
    def from_row(cls, row: tuple) -> "Instruction":
        return cls(
            id=row[0],
            chat_id=row[1],
            message=row[2],
            created_at=row[3],
            read_at=row[4],
            status=row[5],
        )

@dataclass
class Notification:
    chat_id: str
    project_name: str
    message: str
    type: str = "info"  # info / milestone / error / question
    id: Optional[int] = None
    created_at: Optional[str] = None
    sent_at: Optional[str] = None

    @classmethod
    def from_row(cls, row: tuple) -> "Notification":
        return cls(
            id=row[0],
            chat_id=row[1],
            project_name=row[2],
            message=row[3],
            type=row[4],
            created_at=row[5],
            sent_at=row[6],
        )
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/test_models.py -v
```
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/models.py tests/test_models.py
git commit -m "feat: add Instruction and Notification data models"
```

---

### Task 3: Database Module

**Files:**
- Create: `~/Workplace/claude-playground/telegram-mcp/src/db.py`
- Create: `~/Workplace/claude-playground/telegram-mcp/tests/test_db.py`

- [ ] **Step 1: Write tests for DB module**

```python
# tests/test_db.py
import pytest
import asyncio
import os
import tempfile
from src.db import Database

@pytest.fixture
async def db():
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = os.path.join(tmpdir, "test.db")
        database = Database(db_path)
        await database.init()
        yield database
        await database.close()

@pytest.mark.asyncio
async def test_init_creates_tables(db):
    """init() should create instructions and notifications tables."""
    rows = await db.execute_fetchall(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    )
    names = [r[0] for r in rows]
    assert "instructions" in names
    assert "notifications" in names

@pytest.mark.asyncio
async def test_insert_and_get_pending_instructions(db):
    """Insert an instruction, then get_pending_instructions should return it."""
    await db.insert_instruction("chat1", "do this")
    results = await db.get_pending_instructions("chat1")
    assert len(results) == 1
    assert results[0].message == "do this"
    assert results[0].status == "read"  # atomically marked read

@pytest.mark.asyncio
async def test_get_pending_instructions_filters_by_chat_id(db):
    """get_pending_instructions only returns instructions for the given chat_id."""
    await db.insert_instruction("chat1", "for chat1")
    await db.insert_instruction("chat2", "for chat2")
    results = await db.get_pending_instructions("chat1")
    assert len(results) == 1
    assert results[0].message == "for chat1"

@pytest.mark.asyncio
async def test_mark_instruction_done(db):
    """mark_instruction_done sets status to 'done'."""
    await db.insert_instruction("chat1", "do this")
    instructions = await db.get_pending_instructions("chat1")
    await db.mark_instruction_done(instructions[0].id)
    all_instructions = await db.get_all_instructions("chat1")
    assert all_instructions[0].status == "done"

@pytest.mark.asyncio
async def test_insert_and_get_unsent_notifications(db):
    """Insert a notification, get_unsent_notifications should return it."""
    await db.insert_notification("chat1", "soccer", "hello", "info")
    results = await db.get_unsent_notifications()
    assert len(results) == 1
    assert results[0].message == "hello"
    assert results[0].project_name == "soccer"

@pytest.mark.asyncio
async def test_mark_notification_sent(db):
    """After marking sent, notification no longer appears in unsent."""
    await db.insert_notification("chat1", "soccer", "hello", "info")
    unsent = await db.get_unsent_notifications()
    await db.mark_notification_sent(unsent[0].id)
    unsent_after = await db.get_unsent_notifications()
    assert len(unsent_after) == 0
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/test_db.py -v
```
Expected: FAIL — `ModuleNotFoundError: No module named 'src.db'`

- [ ] **Step 3: Implement db.py**

```python
# src/db.py
import aiosqlite
from pathlib import Path
from src.models import Instruction, Notification

DB_DIR = Path(__file__).parent.parent / "data"
DEFAULT_DB_PATH = DB_DIR / "messages.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS instructions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    status TEXT DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id TEXT NOT NULL,
    project_name TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_instructions_pending ON instructions(chat_id, status);
CREATE INDEX IF NOT EXISTS idx_notifications_unsent ON notifications(sent_at) WHERE sent_at IS NULL;
"""


class Database:
    def __init__(self, db_path: str | Path = DEFAULT_DB_PATH):
        self.db_path = Path(db_path)
        self._conn: aiosqlite.Connection | None = None

    async def init(self) -> None:
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._conn = await aiosqlite.connect(str(self.db_path))
        await self._conn.execute("PRAGMA journal_mode=WAL")
        await self._conn.execute("PRAGMA busy_timeout=5000")
        await self._conn.executescript(SCHEMA)
        await self._conn.commit()

    async def close(self) -> None:
        if self._conn:
            await self._conn.close()

    async def execute_fetchall(self, sql: str, params: tuple = ()) -> list[tuple]:
        async with self._conn.execute(sql, params) as cursor:
            return await cursor.fetchall()

    async def insert_instruction(self, chat_id: str, message: str) -> int:
        async with self._conn.execute(
            "INSERT INTO instructions (chat_id, message) VALUES (?, ?)",
            (chat_id, message),
        ) as cursor:
            await self._conn.commit()
            return cursor.lastrowid

    async def get_pending_instructions(self, chat_id: str) -> list[Instruction]:
        # Atomic: UPDATE + RETURNING in one statement (SQLite 3.35+)
        rows = await self.execute_fetchall(
            "UPDATE instructions SET status='read', read_at=CURRENT_TIMESTAMP "
            "WHERE chat_id=? AND status='pending' "
            "RETURNING id, chat_id, message, created_at, read_at, status",
            (chat_id,),
        )
        await self._conn.commit()
        return [Instruction.from_row(r) for r in rows]

    async def get_all_instructions(self, chat_id: str) -> list[Instruction]:
        rows = await self.execute_fetchall(
            "SELECT id, chat_id, message, created_at, read_at, status "
            "FROM instructions WHERE chat_id=? ORDER BY created_at ASC",
            (chat_id,),
        )
        return [Instruction.from_row(r) for r in rows]

    async def mark_instruction_done(self, instruction_id: int) -> None:
        await self._conn.execute(
            "UPDATE instructions SET status='done' WHERE id=?",
            (instruction_id,),
        )
        await self._conn.commit()

    async def insert_notification(
        self, chat_id: str, project_name: str, message: str, type: str = "info"
    ) -> int:
        async with self._conn.execute(
            "INSERT INTO notifications (chat_id, project_name, message, type) "
            "VALUES (?, ?, ?, ?)",
            (chat_id, project_name, message, type),
        ) as cursor:
            await self._conn.commit()
            return cursor.lastrowid

    async def get_unsent_notifications(self) -> list[Notification]:
        rows = await self.execute_fetchall(
            "SELECT id, chat_id, project_name, message, type, created_at, sent_at "
            "FROM notifications WHERE sent_at IS NULL ORDER BY created_at ASC"
        )
        return [Notification.from_row(r) for r in rows]

    async def mark_notification_sent(self, notification_id: int) -> None:
        await self._conn.execute(
            "UPDATE notifications SET sent_at=CURRENT_TIMESTAMP WHERE id=?",
            (notification_id,),
        )
        await self._conn.commit()
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/test_db.py -v
```
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/db.py tests/test_db.py
git commit -m "feat: add database module with SQLite WAL, schema init, and CRUD operations"
```

---

### Task 4: MCP Server

**Files:**
- Create: `~/Workplace/claude-playground/telegram-mcp/src/mcp_server.py`
- Create: `~/Workplace/claude-playground/telegram-mcp/tests/test_mcp_server.py`

- [ ] **Step 1: Write tests for MCP tool logic**

```python
# tests/test_mcp_server.py
import pytest
import os
import tempfile
from src.db import Database
from src.mcp_server import handle_get_instructions, handle_mark_done, handle_send_message

@pytest.fixture
async def db():
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = os.path.join(tmpdir, "test.db")
        database = Database(db_path)
        await database.init()
        yield database
        await database.close()

@pytest.mark.asyncio
async def test_get_instructions_returns_pending(db):
    await db.insert_instruction("chat1", "task A")
    await db.insert_instruction("chat1", "task B")
    result = await handle_get_instructions(db, "chat1", "pending")
    assert len(result) == 2
    assert result[0]["message"] == "task A"
    assert result[1]["message"] == "task B"

@pytest.mark.asyncio
async def test_get_instructions_empty(db):
    result = await handle_get_instructions(db, "chat1", "pending")
    assert result == []

@pytest.mark.asyncio
async def test_mark_done(db):
    await db.insert_instruction("chat1", "task A")
    instructions = await db.get_pending_instructions("chat1")
    result = await handle_mark_done(db, instructions[0].id)
    assert result["status"] == "done"
    all_inst = await db.get_all_instructions("chat1")
    assert all_inst[0].status == "done"

@pytest.mark.asyncio
async def test_send_message_inserts_notification(db):
    result = await handle_send_message(db, "chat1", "soccer", "hello world", "info")
    assert result["sent"] is True
    unsent = await db.get_unsent_notifications()
    assert len(unsent) == 1
    assert unsent[0].message == "hello world"

@pytest.mark.asyncio
async def test_get_instructions_all_status(db):
    await db.insert_instruction("chat1", "task A")
    await db.get_pending_instructions("chat1")  # marks as read
    await db.insert_instruction("chat1", "task B")
    result = await handle_get_instructions(db, "chat1", "all")
    assert len(result) == 2
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/test_mcp_server.py -v
```
Expected: FAIL — `ModuleNotFoundError`

- [ ] **Step 3: Implement MCP server**

```python
# src/mcp_server.py
import os
import asyncio
from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp.types import Tool, TextContent
import json
from src.db import Database

# --- Tool handler functions (testable without MCP) ---

async def handle_get_instructions(
    db: Database, chat_id: str, status: str = "pending"
) -> list[dict]:
    if status == "all":
        instructions = await db.get_all_instructions(chat_id)
    else:
        instructions = await db.get_pending_instructions(chat_id)
    return [
        {
            "id": inst.id,
            "message": inst.message,
            "status": inst.status,
            "created_at": inst.created_at,
        }
        for inst in instructions
    ]


async def handle_mark_done(db: Database, instruction_id: int) -> dict:
    await db.mark_instruction_done(instruction_id)
    return {"instruction_id": instruction_id, "status": "done"}


async def handle_send_message(
    db: Database, chat_id: str, project_name: str, message: str, type: str = "info"
) -> dict:
    await db.insert_notification(chat_id, project_name, message, type)
    return {"sent": True, "type": type}


# --- MCP Server wiring ---

CHAT_ID = os.environ.get("TELEGRAM_CHAT_ID", "")
PROJECT_NAME = os.environ.get("PROJECT_NAME", "unknown")

server = Server("telegram-mcp")


@server.list_tools()
async def list_tools() -> list[Tool]:
    return [
        Tool(
            name="get_instructions",
            description="Check for pending instructions/replies from Telegram",
            inputSchema={
                "type": "object",
                "properties": {
                    "status": {
                        "type": "string",
                        "enum": ["pending", "all"],
                        "default": "pending",
                        "description": "Filter: 'pending' for unread only, 'all' for everything",
                    }
                },
            },
        ),
        Tool(
            name="mark_instruction_done",
            description="Mark an instruction as completed",
            inputSchema={
                "type": "object",
                "properties": {
                    "instruction_id": {
                        "type": "integer",
                        "description": "ID of the instruction to mark as done",
                    }
                },
                "required": ["instruction_id"],
            },
        ),
        Tool(
            name="send_message",
            description="Send a message to Telegram",
            inputSchema={
                "type": "object",
                "properties": {
                    "message": {
                        "type": "string",
                        "description": "Message content to send",
                    },
                    "type": {
                        "type": "string",
                        "enum": ["info", "milestone", "error", "question"],
                        "default": "info",
                        "description": "Message type for formatting",
                    },
                },
                "required": ["message"],
            },
        ),
    ]


_db: Database | None = None

async def get_db() -> Database:
    global _db
    if _db is None:
        _db = Database()
        await _db.init()
    return _db


@server.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    db = await get_db()
    if name == "get_instructions":
        result = await handle_get_instructions(
            db, CHAT_ID, arguments.get("status", "pending")
        )
    elif name == "mark_instruction_done":
        result = await handle_mark_done(db, arguments["instruction_id"])
    elif name == "send_message":
        result = await handle_send_message(
            db, CHAT_ID, PROJECT_NAME,
            arguments["message"], arguments.get("type", "info"),
        )
    else:
        result = {"error": f"Unknown tool: {name}"}
    return [TextContent(type="text", text=json.dumps(result, ensure_ascii=False))]


async def main():
    async with stdio_server() as (read_stream, write_stream):
        await server.run(read_stream, write_stream)


if __name__ == "__main__":
    asyncio.run(main())
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/test_mcp_server.py -v
```
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/mcp_server.py tests/test_mcp_server.py
git commit -m "feat: add MCP server with get_instructions, mark_done, send_message tools"
```

---

### Task 5: Telegram Bot Daemon

**Files:**
- Create: `~/Workplace/claude-playground/telegram-mcp/src/bot.py`
- Create: `~/Workplace/claude-playground/telegram-mcp/tests/test_bot.py`

- [ ] **Step 1: Write tests for bot logic**

```python
# tests/test_bot.py
import pytest
import os
import tempfile
from unittest.mock import AsyncMock, MagicMock
from src.bot import (
    is_chat_allowed,
    format_notification,
    split_message,
    handle_incoming_message,
    send_pending_notifications,
)
from src.db import Database


def test_is_chat_allowed():
    allowed = {"-100123", "-100456"}
    assert is_chat_allowed("-100123", allowed) is True
    assert is_chat_allowed("-100999", allowed) is False


def test_format_notification_milestone():
    result = format_notification("soccer", "milestone", "작업 시작")
    assert "📌" in result
    assert "[soccer]" in result
    assert "작업 시작" in result


def test_format_notification_error():
    result = format_notification("soccer", "error", "something broke")
    assert "⚠️" in result


def test_format_notification_question():
    result = format_notification("soccer", "question", "A or B?")
    assert "❓" in result


def test_format_notification_info():
    result = format_notification("soccer", "info", "done")
    assert "💬" in result


def test_split_message_short():
    """Short messages should not be split."""
    result = split_message("hello")
    assert result == ["hello"]


def test_split_message_long():
    """Messages over 4096 chars should be split."""
    long_msg = "a" * 5000
    result = split_message(long_msg)
    assert len(result) == 2
    assert len(result[0]) <= 4096
    assert "".join(result) == long_msg


@pytest.fixture
async def db():
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = os.path.join(tmpdir, "test.db")
        database = Database(db_path)
        await database.init()
        yield database
        await database.close()


@pytest.mark.asyncio
async def test_handle_incoming_message_allowed(db):
    allowed = {"-100123"}
    await handle_incoming_message(db, "-100123", "do task", allowed)
    instructions = await db.get_pending_instructions("-100123")
    assert len(instructions) == 1

@pytest.mark.asyncio
async def test_handle_incoming_message_blocked(db):
    allowed = {"-100123"}
    await handle_incoming_message(db, "-100999", "do task", allowed)
    instructions = await db.get_pending_instructions("-100999")
    assert len(instructions) == 0

@pytest.mark.asyncio
async def test_send_pending_notifications(db):
    await db.insert_notification("-100123", "soccer", "hello", "info")
    bot_mock = AsyncMock()
    await send_pending_notifications(db, bot_mock)
    bot_mock.send_message.assert_called_once()
    unsent = await db.get_unsent_notifications()
    assert len(unsent) == 0
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/test_bot.py -v
```
Expected: FAIL — `ModuleNotFoundError`

- [ ] **Step 3: Implement bot.py**

```python
# src/bot.py
import asyncio
import logging
import os
import signal
from dotenv import load_dotenv
from telegram import Update, Bot
from telegram.ext import Application, MessageHandler, filters
from src.db import Database

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

EMOJI_MAP = {
    "milestone": "📌",
    "error": "⚠️",
    "question": "❓",
    "info": "💬",
}

MAX_MESSAGE_LENGTH = 4096


def is_chat_allowed(chat_id: str, allowed: set[str]) -> bool:
    return chat_id in allowed


def format_notification(project_name: str, type: str, message: str) -> str:
    emoji = EMOJI_MAP.get(type, "💬")
    return f"{emoji} [{project_name}] {type}\n{message}"


def split_message(text: str) -> list[str]:
    if len(text) <= MAX_MESSAGE_LENGTH:
        return [text]
    chunks = []
    while text:
        chunks.append(text[:MAX_MESSAGE_LENGTH])
        text = text[MAX_MESSAGE_LENGTH:]
    return chunks


async def handle_incoming_message(
    db: Database, chat_id: str, text: str, allowed: set[str]
) -> None:
    if not is_chat_allowed(chat_id, allowed):
        logger.warning(f"Blocked message from unauthorized chat_id: {chat_id}")
        return
    await db.insert_instruction(chat_id, text)
    logger.info(f"Stored instruction from chat_id={chat_id}: {text[:50]}...")


async def send_pending_notifications(db: Database, bot: Bot) -> None:
    notifications = await db.get_unsent_notifications()
    for notif in notifications:
        formatted = format_notification(notif.project_name, notif.type, notif.message)
        for attempt in range(3):
            try:
                for chunk in split_message(formatted):
                    await bot.send_message(chat_id=notif.chat_id, text=chunk)
                await db.mark_notification_sent(notif.id)
                logger.info(f"Sent notification #{notif.id} to {notif.chat_id}")
                break
            except Exception as e:
                wait = 2 ** attempt  # 1s, 2s, 4s
                logger.error(f"Failed to send #{notif.id} (attempt {attempt+1}/3): {e}")
                if attempt < 2:
                    await asyncio.sleep(wait)
                else:
                    logger.error(f"Giving up on notification #{notif.id} after 3 attempts")


async def notification_poller(db: Database, bot: Bot, stop_event: asyncio.Event) -> None:
    while not stop_event.is_set():
        try:
            await send_pending_notifications(db, bot)
        except Exception as e:
            logger.error(f"Notification poller error: {e}")
        await asyncio.sleep(2)


async def main() -> None:
    load_dotenv()
    token = os.environ["TELEGRAM_BOT_TOKEN"]
    allowed_chat_ids = set(
        cid.strip() for cid in os.environ.get("ALLOWED_CHAT_IDS", "").split(",") if cid.strip()
    )

    db = Database()
    await db.init()

    app = Application.builder().token(token).build()
    stop_event = asyncio.Event()

    async def on_message(update: Update, context) -> None:
        if update.message and update.message.text:
            chat_id = str(update.effective_chat.id)
            await handle_incoming_message(db, chat_id, update.message.text, allowed_chat_ids)

    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, on_message))

    # Graceful shutdown
    loop = asyncio.get_event_loop()
    for sig in (signal.SIGTERM, signal.SIGINT):
        loop.add_signal_handler(sig, lambda: stop_event.set())

    # Start notification poller as background task
    poller_task = asyncio.create_task(notification_poller(db, app.bot, stop_event))

    # Start bot polling
    await app.initialize()
    await app.start()
    await app.updater.start_polling()

    logger.info("Bot started. Waiting for messages...")
    await stop_event.wait()

    logger.info("Shutting down...")
    await app.updater.stop()
    await app.stop()
    await app.shutdown()
    poller_task.cancel()
    await db.close()


if __name__ == "__main__":
    asyncio.run(main())
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/test_bot.py -v
```
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/bot.py tests/test_bot.py
git commit -m "feat: add Telegram bot daemon with message handling and notification polling"
```

---

### Task 6: launchd Configuration & Project MCP Registration

**Files:**
- Create: `~/Workplace/claude-playground/telegram-mcp/com.claude.telegram-bot.plist`
- Create: `~/Workplace/claude-playground/soccer/.claude/settings.json`

- [ ] **Step 1: Create launchd plist**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.claude.telegram-bot</string>
    <key>ProgramArguments</key>
    <array>
        <string>/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/.venv/bin/python</string>
        <string>/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/src/bot.py</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/logs/bot.out.log</string>
    <key>StandardErrorPath</key>
    <string>/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/logs/bot.err.log</string>
    <key>WorkingDirectory</key>
    <string>/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp</string>
</dict>
</plist>
```

- [ ] **Step 2: Create soccer project MCP settings**

```json
{
  "mcpServers": {
    "telegram": {
      "command": "/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/.venv/bin/python",
      "args": ["/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/src/mcp_server.py"],
      "env": {
        "TELEGRAM_CHAT_ID": "YOUR_CHAT_ID_HERE",
        "PROJECT_NAME": "soccer"
      }
    }
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add com.claude.telegram-bot.plist
git commit -m "feat: add launchd plist and soccer MCP registration"
```

---

### Task 7: Integration Test & Manual Verification

- [ ] **Step 1: Run full test suite**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/pytest tests/ -v
```
Expected: All tests PASS

- [ ] **Step 2: Set up .env with real credentials**

```bash
cp .env.example .env
# Edit .env with real TELEGRAM_BOT_TOKEN and ALLOWED_CHAT_IDS
```

- [ ] **Step 3: Manual test — start bot**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
.venv/bin/python src/bot.py
```
Send a test message from Telegram. Check logs for "Stored instruction" output.

- [ ] **Step 4: Manual test — MCP server**

```bash
cd ~/Workplace/claude-playground/telegram-mcp
TELEGRAM_CHAT_ID="your-chat-id" PROJECT_NAME="test" .venv/bin/python -c "
import asyncio
from src.mcp_server import handle_get_instructions, handle_send_message
from src.db import Database
async def test():
    db = Database()
    await db.init()
    result = await handle_send_message(db, 'your-chat-id', 'test', 'MCP 연결 테스트', 'info')
    print(result)
    instructions = await handle_get_instructions(db, 'your-chat-id', 'pending')
    print(instructions)
    await db.close()
asyncio.run(test())
"
```
Expected: Telegram에서 "💬 [test] info\nMCP 연결 테스트" 메시지 수신

- [ ] **Step 5: Register launchd daemon**

```bash
cp com.claude.telegram-bot.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.claude.telegram-bot.plist
```

- [ ] **Step 6: Verify daemon is running**

```bash
launchctl list | grep telegram
```
Expected: PID와 함께 `com.claude.telegram-bot` 표시

- [ ] **Step 7: Final commit**

```bash
git add -A
git commit -m "chore: finalize integration tests and verification"
```
