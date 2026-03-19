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

- **Telegram Bot 데몬**: 상시 실행, 메시지 수신 → SQLite 저장, 미전송 알림 → Telegram 발송
- **MCP Server**: Claude Code가 프로젝트별로 실행, SQLite를 통해 Bot과 통신

## Project Structure

```
~/Workplace/claude-playground/telegram-mcp/
├── pyproject.toml
├── .env                          ← TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
├── src/
│   ├── bot.py                    ← Telegram Bot 데몬 (상시 실행)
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
      "command": "python",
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
```

### Data Flow

1. Telegram에서 지시 → Bot이 `instructions`에 INSERT
2. Claude Code가 `get_instructions`로 pending 조회 → read 처리
3. Claude Code가 `send_message`로 `notifications`에 INSERT
4. Bot 데몬이 `notifications`에서 미전송 건 조회(2초 폴링) → Telegram 전송 → `sent_at` 업데이트

## MCP Tools

| Tool | Description | Parameters |
|------|-------------|------------|
| `get_instructions` | 밀린 지시/답변 확인 | `status`: pending/all (기본 pending) |
| `mark_instruction_done` | 지시 처리 완료 표시 | `instruction_id`: int |
| `send_message` | Telegram에 메시지 전송 | `message`: str, `type`: info/milestone/error/question |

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

## Bot Daemon Behavior

1. **메시지 수신**: Telegram 메시지 → `instructions` 테이블 저장
2. **알림 발송**: `notifications` 테이블 2초 폴링, 미전송 건 Telegram 전송
3. **보안**: 등록된 chat_id만 처리, 나머지 무시

## Communication Pattern

- **비동기 중심**: Claude가 메시지 보내고 작업 계속/종료, 답변은 나중에 확인
- **폴링**: Claude Code가 5분마다 `get_instructions` 호출로 새 지시 확인
- **타임아웃 없음**: 지시는 SQLite에 무기한 보관, 확인할 때 가져감

## Dependencies

- Python 3.11+
- `mcp` — MCP Server SDK
- `python-telegram-bot` — Telegram Bot API
- `aiosqlite` — 비동기 SQLite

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
        <string>/path/to/venv/bin/python</string>
        <string>/Users/youngrackchoi/Workplace/claude-playground/telegram-mcp/src/bot.py</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>EnvironmentVariables</key>
    <dict>
        <key>TELEGRAM_BOT_TOKEN</key>
        <string>your-token</string>
    </dict>
</dict>
</plist>
```
