# Telegram MCP Server Design

## Overview

Claude Code와 Telegram 간 양방향 통신을 위한 MCP Server.
상위 디렉토리에 하나의 서버를 두고, 프로젝트별로 다른 chat_id/project_name으로 MCP 등록하여 사용.

## Architecture

**접근법: 2프로세스 분리**

```
[Telegram Bot 데몬] ←SQLite→ [MCP Server] ←stdio→ [Claude Code]
     (상시 실행)                (Claude Code가 실행)
```

- **Telegram Bot 데몬**: 상시 실행(long-polling), 메시지 수신 → SQLite 저장, 미전송 알림 → Telegram 발송
- **MCP Server**: Claude Code가 프로젝트별로 실행, SQLite를 통해 Bot과 통신

## Project Structure

```
~/Workplace/claude-playground/telegram-mcp/
├── pyproject.toml
├── .env                          ← TELEGRAM_BOT_TOKEN, allowed CHAT_IDs
├── src/
│   ├── bot.py                    ← Telegram Bot 데몬 (상시 실행, long-polling)
│   ├── mcp_server.py             ← MCP Server (Claude Code가 실행)
│   ├── db.py                     ← SQLite 공유 모듈
│   └── models.py                 ← 메시지 데이터 모델
├── data/
│   └── messages.db               ← SQLite 파일 (자동 생성)
└── com.claude.telegram-bot.plist ← macOS launchd 설정
```

## Per-Project MCP Registration

각 프로젝트의 `.claude/settings.json`:

```json
{
  "mcpServers": {
    "telegram": {
      "command": "/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/.venv/bin/python",
      "args": ["/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/src/mcp_server.py"],
      "env": {
        "TELEGRAM_CHAT_ID": "-100xxxxx",
        "PROJECT_NAME": "soccer"
      }
    }
  }
}
```

## SQLite Schema

```sql
PRAGMA journal_mode=WAL;
PRAGMA busy_timeout=5000;

CREATE TABLE instructions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    status TEXT DEFAULT 'pending'     -- pending / read / done
);

CREATE TABLE notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id TEXT NOT NULL,
    project_name TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',         -- info / milestone / error / question
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP NULL
);

CREATE INDEX idx_instructions_pending ON instructions(chat_id, status);
CREATE INDEX idx_notifications_unsent ON notifications(sent_at) WHERE sent_at IS NULL;
```

### Concurrency

- WAL mode로 Bot 데몬과 MCP Server가 동시에 읽기/쓰기 가능
- `busy_timeout=5000`으로 잠금 충돌 시 최대 5초 대기 후 재시도
- `db.py` 모듈에서 연결 시 항상 WAL + busy_timeout 설정

### Data Flow

1. Telegram에서 지시 → Bot이 `instructions`에 INSERT
2. Claude Code가 `get_instructions`로 pending 조회 → 원자적으로 read 처리 (`UPDATE ... WHERE status='pending' RETURNING *`)
3. Claude Code가 `send_message`로 `notifications`에 INSERT
4. Bot 데몬이 `notifications`에서 미전송 건 조회(2초 폴링) → Telegram 전송 → `sent_at` 업데이트

## MCP Tools

| Tool | Description | Parameters |
|------|-------------|------------|
| `get_instructions` | 밀린 지시/답변 확인 | `status`: pending/all (기본 pending) |
| `mark_instruction_done` | 지시 처리 완료 표시 | `instruction_id`: int |
| `send_message` | Telegram에 메시지 전송 | `message`: str, `type`: info/milestone/error/question |

### Instruction Status Lifecycle

```
pending → read (Claude가 get_instructions로 조회 시)
read → done (Claude가 mark_instruction_done 호출 시)
```

- `pending`: 아직 Claude가 확인하지 않은 상태
- `read`: Claude가 확인했지만 아직 처리 중
- `done`: 처리 완료

## Telegram Message Format

```
📌 [soccer] milestone
작업 시작: 로그인 API 구현

⚠️ [soccer] error
TypeError: Cannot read property 'id' of undefined

💬 [soccer] info
PR #12 생성 완료

❓ [soccer] question
DB 스키마 A안 vs B안?
```

Telegram 메시지 길이 제한(4096자) 초과 시 자동으로 분할 전송.

## Bot Daemon Behavior

1. **메시지 수신**: long-polling으로 Telegram 메시지 수신 → `instructions` 테이블 저장
2. **알림 발송**: `notifications` 테이블 2초 폴링, 미전송 건 Telegram 전송
3. **보안**: `.env`에 등록된 `ALLOWED_CHAT_IDS` 목록과 대조, 미등록 chat_id는 무시
4. **에러 처리**: Telegram API 실패 시 3회 재시도(exponential backoff), 이후 로그 기록 후 skip
5. **graceful shutdown**: SIGTERM 수신 시 진행 중인 전송 완료 후 종료

## Communication Pattern

- **비동기 중심**: Claude가 메시지 보내고 작업 계속/종료, 답변은 나중에 확인
- **폴링**: Claude Code 세션 활성 시 `get_instructions` 호출로 새 지시 확인. 자동 폴링은 없으며, Claude가 작업 흐름 중 적절한 시점에 호출.
- **타임아웃 없음**: 지시는 SQLite에 무기한 보관, 확인할 때 가져감

## Configuration

Bot 데몬과 MCP Server 모두 `.env` 파일에서 설정을 로드:

```env
TELEGRAM_BOT_TOKEN=your-bot-token
ALLOWED_CHAT_IDS=-100123456,-100789012
```

- `TELEGRAM_BOT_TOKEN`: Bot 데몬이 Telegram API 호출에 사용
- `ALLOWED_CHAT_IDS`: Bot 데몬이 수신 메시지 필터링에 사용

MCP Server는 `.env`를 읽지 않고, Claude Code가 주입하는 env 변수(`TELEGRAM_CHAT_ID`, `PROJECT_NAME`)만 사용.
단, DB 경로는 하드코딩 (프로젝트 내 `data/messages.db`).

## Dependencies

- Python 3.11+
- `mcp` — MCP Server SDK
- `python-telegram-bot` — Telegram Bot API
- `aiosqlite` — 비동기 SQLite
- `python-dotenv` — .env 파일 로딩 (Bot 데몬용)

## Execution

- **Bot 데몬**: macOS `launchd`로 부팅 시 자동 시작 (`KeepAlive: true`)
- **MCP Server**: Claude Code가 프로젝트별 settings.json 통해 자동 실행

### launchd Configuration

```xml
<!-- ~/Library/LaunchAgents/com.claude.telegram-bot.plist -->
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

Bot 데몬은 WorkingDirectory에서 `.env`를 로드하므로 launchd plist에 환경변수를 직접 넣지 않음.
