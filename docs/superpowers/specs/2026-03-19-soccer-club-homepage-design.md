# APOLLO FC 축구부 홈페이지 디자인 스펙

## 1. 프로젝트 개요

### 목적
전 연령대(중/고/대학생/사회인)가 참여하는 사회인 축구 동아리 "APOLLO FC"의 홍보 홈페이지와 관리자 페이지를 구축한다.

### 핵심 요구사항
- **홍보 페이지**: 화려하고 모던하고 세련된 디자인, 3가지 테마 동적 전환
- **관리자 페이지**: 사용성 중심의 깔끔한 관리 도구
- **대상**: 전 연령대 사회인 축구 동아리 (접근성 및 직관성 중요)

### 임시 브랜딩
- 팀명: APOLLO FC (임시, 추후 교체 가능하도록 설정 파일에서 관리)
- 슬로건: RISE TOGETHER

---

## 2. 기술 스택

| 영역 | 기술 | 비고 |
|------|------|------|
| 백엔드 | Java + Spring Boot | REST API 서버 |
| ORM | JPA (Hibernate) | |
| DB | PostgreSQL | |
| 프론트엔드 | Vite + React (SPA) | |
| 스타일링 | Styled Components / Emotion | CSS-in-JS |
| 애니메이션 | GSAP (ScrollTrigger) | 스크롤 기반 인터랙션 |
| 배포 | Docker + Docker Compose | nginx + Spring Boot + PostgreSQL |

### 배포 아키텍처 (Docker)
```
docker-compose.yml
├── nginx (React 정적 파일 서빙 + API 리버스 프록시)
│   ├── / → React SPA (Vite 빌드 결과)
│   └── /api → Spring Boot (프록시)
├── spring-boot (Java API 서버)
│   └── :8080 → REST API
└── postgresql
    └── :5432 → 데이터베이스
```

### SEO 보완
SPA 특성상 SEO가 약하므로 Spring Boot에서 메타태그 주입 방식(서버 사이드 메타태그 렌더링)을 주요 전략으로 사용한다. 추가로 `vite-plugin-prerender`를 활용하여 주요 홍보 페이지를 빌드 시점에 프리렌더링할 수 있다.

### 파일 스토리지 전략
- **저장소**: Docker 볼륨 기반 로컬 파일시스템 (`/uploads/` 디렉토리)
- **Docker 볼륨 마운트**: `./uploads:/app/uploads` (데이터 영속성 보장)
- **허용 포맷**: 이미지(JPG, PNG, WebP, GIF), 최대 10MB
- **이미지 처리**: 업로드 시 썸네일(400px) 자동 생성, 원본 보존
- **nginx 직접 서빙**: `/uploads/` 경로는 nginx에서 정적 파일로 직접 서빙

### 초기 설정
- **시드 데이터**: `backend/src/main/resources/data.sql`에 초기 SUPER_ADMIN 계정 생성
- 기본 계정: `admin` / `changeme` (첫 로그인 시 비밀번호 변경 강제)
- 기본 `team_info` 레코드 1개 생성

---

## 3. 디자인 시스템 — 3가지 테마

사용자가 설정 패널(네비게이션의 ⚙️ 아이콘)을 통해 테마를 전환할 수 있다. 선택한 테마는 localStorage에 저장되어 재방문 시 유지된다. 기본 테마는 Elite Black.

### 테마 A: Elite Black (기본)
- Primary: `#0D0D0D` (딥 블랙)
- Secondary: `#1A1A2E` (다크 네이비)
- Accent: `#E63946` (비비드 레드)
- Gold: `#FFD700`
- Text: `#F1F1F1` / `#8A8A8A`
- 헤드라인: Bebas Neue
- 본문: Inter
- 숫자: Oswald

### 테마 B: Pitch Green
- Primary: `#FFFFFF` (클린 화이트)
- Secondary: `#1B5E20` (딥 그린)
- Accent: `#76FF03` (라임 그린)
- Dark: `#212121`
- Warm: `#FF6D00` (오렌지)
- 헤드라인: Montserrat Black
- 본문: Noto Sans KR
- 포인트: Rajdhani

### 테마 C: Modern Minimal
- Primary: `#FAFAFA` (소프트 화이트)
- Secondary: `#111827` (차콜 네이비)
- Accent: `#2563EB` (로열 블루)
- Subtle: `#E5E7EB` (라이트 그레이)
- Highlight: `#FBBF24` (앰버)
- 헤드라인: Plus Jakarta Sans
- 본문: Pretendard
- 수치: Space Grotesk

### 테마 전환 UI
네비게이션의 설정(⚙️) 아이콘 클릭 시 설정 패널이 열리고, 3가지 테마를 카드형 미리보기와 함께 선택할 수 있다. CSS custom properties(`--color-primary`, `--color-accent` 등)를 활용하여 테마 전환 시 전체 페이지에 즉시 반영.

---

## 4. 홍보 페이지 (Public Site)

### 사이트맵
```
/ (홈) → /about → /squad → /schedule → /gallery → /notices → /join
```

### 4.1 홈 (메인 페이지)
스크롤 순서:
1. **네비게이션**: 고정 헤더, 로고 + 메뉴 + 설정 아이콘. 스크롤 시 투명→솔리드 전환. 모바일: 햄버거 메뉴.
2. **히어로 섹션**: 풀스크린 배경 영상/이미지 + 오버레이 그라데이션. 팀 슬로건 타이핑 애니메이션. CTA: "입부 신청", "경기 일정". 스크롤 다운 유도 화살표.
3. **다음 경기 카운트다운**: 상대팀 정보, D-day 카운트다운 (일/시/분), 경기 장소/시간.
4. **최근 경기 결과**: 3개 카드 (WIN/DRAW/LOSS 색상 구분), 스코어 + 상대팀.
5. **선수단 미리보기**: 4명 하이라이트 카드 (포지션별), "전체 선수단 보기" 링크.
6. **최신 공지사항**: 3개 항목 리스트, 카테고리 태그(공지/이벤트/일정).
7. **푸터**: 팀 정보, SNS 링크 (인스타/유튜브/카카오).

### 4.2 팀 소개 (/about)
- 축구부 역사 및 비전 (`team_info`에서 조회)
- 지도자/스태프 소개 — 감독, 코치 (`staff` 테이블에서 조회)
- 성과/수상 타임라인 (`achievements` 테이블에서 조회)

### 4.3 선수단 (/squad)
- 선수 카드 그리드 (포지션별 필터: GK/DF/MF/FW)
- 카드: 프로필 사진, 등번호, 이름, 포지션
- 카드 hover 시 3D tilt 효과 + 상세 정보 오버레이
- 선수 상세: 프로필, 생년월일, 키/몸무게, 한마디

### 4.4 일정 & 결과 (/schedule)
- 시즌 경기 캘린더 (타임라인 UI)
- 다가오는 경기: 카운트다운 타이머
- 지난 경기: 스코어보드 카드 + 득점자 + 경기 요약
- 리그 순위표 (`standings` 테이블에서 조회)

### 4.5 갤러리 (/gallery)
- Masonry 레이아웃 포토 갤러리
- 카테고리 분류 (경기/훈련/이벤트)
- 이미지 클릭 시 라이트박스 (줌 + 스와이프)
- 무한 스크롤 또는 "더 보기"

### 4.6 공지사항 (/notices)
- 게시판 형태 목록 (제목, 카테고리, 날짜, 조회수)
- 카테고리 필터 (공지/모집/이벤트/일정)
- 상세 페이지

### 4.7 입부 안내 (/join)
- 모집 안내 정보
- 온라인 지원 폼: 이름, 연락처, 포지션, 자기소개
- 제출 완료 확인 화면

### 애니메이션 (GSAP ScrollTrigger)
- 각 섹션 진입 시 fade-in + slide-up
- 팀 통계 카운트업 애니메이션
- 선수 카드 순차 등장
- 모바일에서는 무거운 애니메이션 비활성화 (`prefers-reduced-motion`)

### 반응형 전략
- Mobile-first 접근
- 브레이크포인트: 모바일(~640px) / 태블릿(~1024px) / 데스크톱(1024px~)
- 터치 친화적: 최소 44px 터치 영역

---

## 5. 관리자 페이지 (Admin)

### 접근 경로
`/admin` → 로그인 → `/admin/dashboard`

### 디자인 원칙
- 라이트 모드 기반 (홍보 페이지와 독립)
- 다크 사이드바 + 라이트 콘텐츠 영역
- 사용성과 효율성 중심
- 사이드바 축소 가능, 모바일에서 햄버거 메뉴

### 5.1 로그인 (/admin/login)
- 카드형 로그인 폼 (아이디 + 비밀번호)
- JWT 기반 인증

### 5.2 대시보드 (/admin/dashboard)
- 통계 카드: 등록 선수 수, 다음 경기 D-day, 시즌 전적, 신규 지원서
- 최근 활동 로그 (타임라인)
- 빠른 작업 버튼 (선수 등록, 경기 등록, 공지 작성, 사진 업로드)

### 5.3 선수 관리 (/admin/players)
- 포지션별 필터 탭 (전체/GK/DF/MF/FW)
- 데이터 테이블: 프로필, 등번호, 포지션, 입부일, 상태, 관리(수정/삭제)
- 선수 등록/수정 폼: 이름, 등번호, 포지션, 프로필 사진 업로드, 생년월일, 키/몸무게, 한줄 소개
- 페이지네이션

### 5.4 경기 관리 (/admin/matches)
- 경기 등록: 상대팀, 일시, 장소, 경기 유형(리그/친선/대회)
- 결과 입력: 스코어, 경기 요약
- 출전 선수 관리: 선수 선택(멀티 셀렉트), 선발/교체 구분, 득점/어시스트 기록 (`match_players` CRUD)
- 목록 + 필터 (예정/완료)

### 5.5 갤러리 관리 (/admin/gallery)
- 앨범 생성 (제목, 설명, 연관 경기)
- 이미지 업로드 (Drag & Drop 지원)
- 대표 이미지 지정, 정렬 순서 관리

### 5.6 스태프 관리 (/admin/staff)
- 지도자/스태프 목록 (감독, 코치 등)
- CRUD: 이름, 직책, 프로필 사진, 소개글
- Drag & Drop으로 표시 순서 변경

### 5.7 성과/수상 관리 (/admin/achievements)
- 수상/성과 타임라인 관리
- CRUD: 수상명, 설명, 달성 날짜
- 날짜순 자동 정렬

### 5.8 순위 관리 (/admin/standings)
- 시즌/리그별 순위 데이터 입력
- 테이블 형태로 팀별 전적 일괄 입력 (경기수, 승/무/패, 득실점, 승점)
- 우리 팀 하이라이트 표시

### 5.9 공지사항 관리 (/admin/notices)
- 공지사항 CRUD
- 리치 텍스트 에디터
- 카테고리 선택, 상단 고정 토글

### 5.10 지원서 관리 (/admin/applications)
- 접수된 지원서 목록
- 상태 변경: 접수 → 검토중 → 합격/불합격
- 상세 보기 (지원자 정보)

### 5.11 설정 (/admin/settings)
- 팀 기본 정보 수정 (팀명, 슬로건, 로고, 연락처, SNS 링크)
- 관리자 계정 관리 (SUPER_ADMIN, ADMIN, EDITOR 역할)

---

## 6. 데이터 모델

### 6.1 players (선수)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| name | VARCHAR(50) | 이름 |
| back_number | INT | 등번호 |
| position | ENUM(GK,DF,MF,FW) | 포지션 |
| profile_image | VARCHAR(255) | 프로필 사진 URL |
| birth_date | DATE | 생년월일 |
| height | INT | 키(cm) |
| weight | INT | 몸무게(kg) |
| bio | TEXT | 한줄 소개 |
| is_active | BOOLEAN | 활동 여부 |
| joined_at | DATE | 입부일 |
| created_at / updated_at | TIMESTAMP | 생성/수정 시각 |

### 6.2 matches (경기)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| opponent | VARCHAR(100) | 상대팀 |
| match_date | DATETIME | 경기 일시 |
| location | VARCHAR(200) | 경기 장소 |
| home_score | INT | 우리팀 득점 |
| away_score | INT | 상대팀 득점 |
| result | ENUM(WIN,DRAW,LOSS) | 경기 결과 |
| match_type | ENUM(LEAGUE,FRIENDLY,TOURNAMENT) | 경기 유형 |
| summary | TEXT | 경기 요약 |
| thumbnail | VARCHAR(255) | 대표 이미지 URL |
| created_at / updated_at | TIMESTAMP | |

### 6.3 match_players (경기 출전 선수)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| match_id | FK → matches | 경기 |
| player_id | FK → players | 선수 |
| goals | INT | 득점 수 |
| assists | INT | 어시스트 수 |
| is_starter | BOOLEAN | 선발 여부 |

### 6.4 notices (공지사항)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| title | VARCHAR(200) | 제목 |
| content | TEXT | 내용 |
| category | ENUM(GENERAL,RECRUIT,EVENT,SCHEDULE) | 카테고리 |
| is_pinned | BOOLEAN | 상단 고정 |
| view_count | INT | 조회수 |
| author_id | FK → admins | 작성자 |
| created_at / updated_at | TIMESTAMP | |

### 6.5 staff (스태프/지도자)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| name | VARCHAR(50) | 이름 |
| role | VARCHAR(50) | 직책 (감독, 코치 등) |
| profile_image | VARCHAR(255) | 프로필 사진 URL |
| bio | TEXT | 소개 |
| sort_order | INT | 표시 순서 |
| created_at / updated_at | TIMESTAMP | |

### 6.6 achievements (성과/수상)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| title | VARCHAR(200) | 수상명/성과명 |
| description | TEXT | 설명 |
| achieved_date | DATE | 달성 날짜 |
| created_at / updated_at | TIMESTAMP | |

### 6.7 standings (리그 순위)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| season | VARCHAR(20) | 시즌 (예: "2026") |
| league_name | VARCHAR(100) | 리그명 |
| team_name | VARCHAR(100) | 팀명 |
| played | INT | 경기 수 |
| won | INT | 승 |
| drawn | INT | 무 |
| lost | INT | 패 |
| goals_for | INT | 득점 |
| goals_against | INT | 실점 |
| points | INT | 승점 |
| rank | INT | 순위 |
| is_our_team | BOOLEAN | 우리 팀 여부 |
| created_at / updated_at | TIMESTAMP | |

### 6.8 gallery (갤러리/앨범)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| title | VARCHAR(200) | 제목 |
| description | TEXT | 설명 |
| category | ENUM(MATCH,TRAINING,EVENT) | 카테고리 |
| match_id | FK → matches (nullable) | 연관 경기 |
| thumbnail_image_id | FK → gallery_images (nullable) | 대표 이미지 |
| created_at / updated_at | TIMESTAMP | |

### 6.9 gallery_images (갤러리 이미지)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| gallery_id | FK → gallery | 갤러리 |
| image_url | VARCHAR(255) | 이미지 URL |
| sort_order | INT | 정렬 순서 |

### 6.10 admins (관리자)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| username | VARCHAR(50) | 로그인 ID |
| password_hash | VARCHAR(255) | 비밀번호 해시 |
| name | VARCHAR(50) | 이름 |
| role | ENUM(SUPER_ADMIN,ADMIN,EDITOR) | 역할 |
| must_change_password | BOOLEAN | 비밀번호 변경 필요 여부 (기본 true) |
| created_at / updated_at | TIMESTAMP | |

### 6.11 team_info (팀 기본 정보)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID (단일 레코드) |
| team_name | VARCHAR(100) | 팀명 |
| slogan | VARCHAR(200) | 슬로건 |
| founded_year | INT | 창단 연도 |
| description | TEXT | 팀 소개 |
| logo_url | VARCHAR(255) | 로고 이미지 |
| home_ground | VARCHAR(200) | 홈 구장 |
| contact_email | VARCHAR(100) | 연락처 |
| sns_links | JSON | SNS 링크 |

### 6.12 applications (입부 지원서)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | PK, BIGINT | 고유 ID |
| name | VARCHAR(50) | 지원자 이름 |
| phone | VARCHAR(20) | 연락처 |
| position | ENUM(GK,DF,MF,FW) | 희망 포지션 |
| introduction | TEXT | 자기소개 |
| status | ENUM(RECEIVED,REVIEWING,ACCEPTED,REJECTED) | 상태 |
| created_at / updated_at | TIMESTAMP | |

### 핵심 관계
- `players` ↔ `matches` → `match_players` (다대다)
- `gallery` → `matches` (경기별 사진)
- `gallery` → `gallery_images` (1:N)
- `gallery.thumbnail_image_id` → `gallery_images` (대표 이미지)
- `notices` → `admins` (작성자)
- `staff`, `achievements`, `standings` — 독립 테이블

---

## 7. API 설계

### 인증
- JWT 기반, 관리자 전용 (일반 사용자 로그인 불필요)
- 역할: SUPER_ADMIN, ADMIN, EDITOR

### 페이지네이션 규약
모든 리스트 API는 동일한 페이지네이션 파라미터와 응답 형식을 따른다.
- **요청 파라미터**: `page` (0-based, 기본 0), `size` (기본 10), `sort` (예: `createdAt,desc`)
- **응답 형식**:
```json
{
  "content": [...],
  "totalElements": 100,
  "totalPages": 10,
  "page": 0,
  "size": 10
}
```

### 공개 API (인증 불필요)
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | /api/team | 팀 기본 정보 |
| GET | /api/staff | 스태프/지도자 목록 |
| GET | /api/achievements | 성과/수상 목록 |
| GET | /api/players | 선수 목록 (포지션 필터) |
| GET | /api/players/:id | 선수 상세 |
| GET | /api/matches | 경기 목록 (upcoming/past 필터) |
| GET | /api/matches/:id | 경기 상세 (출전 선수 포함) |
| GET | /api/standings | 리그 순위표 (시즌 필터) |
| GET | /api/notices | 공지사항 목록 (페이지네이션, 카테고리) |
| GET | /api/notices/:id | 공지사항 상세 |
| GET | /api/gallery | 갤러리 목록 (카테고리 필터) |
| GET | /api/gallery/:id | 앨범 상세 (이미지 포함) |
| POST | /api/applications | 입부 지원서 제출 |

### 관리자 API (JWT 인증 필수)
| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | /api/auth/login | 로그인 |
| POST | /api/auth/logout | 로그아웃 |
| GET | /api/auth/me | 현재 사용자 정보 |
| PUT | /api/admin/team | 팀 정보 수정 |
| POST | /api/admin/players | 선수 등록 |
| PUT | /api/admin/players/:id | 선수 수정 |
| DELETE | /api/admin/players/:id | 선수 삭제 |
| POST | /api/admin/staff | 스태프 등록 |
| PUT | /api/admin/staff/:id | 스태프 수정 |
| DELETE | /api/admin/staff/:id | 스태프 삭제 |
| POST | /api/admin/achievements | 성과 등록 |
| PUT | /api/admin/achievements/:id | 성과 수정 |
| DELETE | /api/admin/achievements/:id | 성과 삭제 |
| POST | /api/admin/matches | 경기 등록 |
| PUT | /api/admin/matches/:id | 경기 수정 |
| DELETE | /api/admin/matches/:id | 경기 삭제 |
| POST | /api/admin/matches/:id/players | 출전 선수 등록/수정 (배열) |
| POST | /api/admin/standings | 순위 데이터 등록/갱신 |
| POST | /api/admin/notices | 공지사항 작성 |
| PUT | /api/admin/notices/:id | 공지사항 수정 |
| DELETE | /api/admin/notices/:id | 공지사항 삭제 |
| POST | /api/admin/gallery | 앨범 생성 |
| PUT | /api/admin/gallery/:id | 앨범 수정 |
| DELETE | /api/admin/gallery/:id | 앨범 삭제 |
| POST | /api/admin/gallery/:id/photos | 사진 업로드 (멀티파트) |
| DELETE | /api/admin/gallery/:id/photos/:photoId | 사진 삭제 |
| GET | /api/admin/applications | 지원서 목록 (상태 필터) |
| GET | /api/admin/applications/:id | 지원서 상세 |
| PUT | /api/admin/applications/:id | 지원서 상태 변경 |
| POST | /api/admin/upload | 범용 파일 업로드 (이미지, 최대 10MB) |

---

## 8. 테스트 전략

| 종류 | 도구 | 우선순위 | 커버리지 목표 |
|------|------|----------|---------------|
| E2E | Playwright | P0 | 핵심 흐름 100% |
| 통합 | Vitest | P1 | API 연동 90%+ |
| 유닛 | Vitest (FE) + JUnit (BE) | P2 | 비즈니스 로직 80%+ |
| 접근성 | axe-core | P3 | 기본 검사 |

---

## 9. 프로젝트 구조 (예상)

```
soccer/
├── docker-compose.yml
├── backend/                    # Spring Boot
│   ├── src/main/java/
│   │   └── com/apollofc/
│   │       ├── config/         # Security, CORS, etc.
│   │       ├── controller/     # REST Controllers
│   │       ├── service/        # Business Logic
│   │       ├── repository/     # JPA Repositories
│   │       ├── entity/         # JPA Entities
│   │       └── dto/            # Data Transfer Objects
│   └── src/main/resources/
│       └── application.yml
├── frontend/                   # Vite + React
│   ├── src/
│   │   ├── components/         # 공통 컴포넌트
│   │   ├── pages/              # 페이지 컴포넌트
│   │   │   ├── public/         # 홍보 페이지
│   │   │   └── admin/          # 관리자 페이지
│   │   ├── styles/             # Styled Components 테마
│   │   ├── hooks/              # 커스텀 훅
│   │   ├── api/                # API 호출 함수
│   │   └── utils/              # 유틸리티
│   └── vite.config.ts
└── nginx/
    └── nginx.conf              # 리버스 프록시 설정
```
