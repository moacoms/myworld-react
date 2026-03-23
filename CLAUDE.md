# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MyWorld RPG는 마인크래프트 스타일의 2D 탑다운 웹 RPG 게임입니다.
- **대상**: 만 8세 아이들과 함께 만드는 프로젝트
- **기술 스택**: React + Vite + Context API
- **원본**: `C:\react_pj\myworld\index.html` (Vanilla JS 단일 파일)에서 React로 마이그레이션

## Development Commands

```bash
npm run dev           # 개발 서버 실행
npm run dev -- --host # 개발 서버 (네트워크 접근 허용)
npm run build         # 프로덕션 빌드
npm run preview       # 빌드 결과 미리보기
npm run server        # 멀티플레이어 WebSocket 서버
npm run start         # 게임 + 멀티플레이어 서버 동시 실행
npm run lint          # ESLint 코드 검사
```

## Architecture

### 프로젝트 구조
```
myworld-react/
├── server.js                  # 멀티플레이어 WebSocket 서버
│
src/
├── App.jsx                    # 메인 앱 (화면 라우팅, 자동저장, 멀티플레이어)
├── App.css                    # 전역 스타일
├── main.jsx                   # React 엔트리포인트
├── index.css                  # 기본 CSS
│
├── context/
│   ├── GameContext.jsx        # 전역 상태 관리 (Context + useReducer)
│   └── MultiplayerContext.jsx # 멀티플레이어 상태 (WebSocket 연결)
│
├── components/
│   ├── screens/               # 화면 컴포넌트
│   │   ├── TitleScreen.jsx    # 타이틀/캐릭터 생성
│   │   ├── VillageScreen.jsx  # 마을 맵
│   │   ├── FieldScreen.jsx    # 필드 탐험
│   │   ├── HouseScreen.jsx    # 집 내부
│   │   ├── CombatScreen.jsx   # 턴제 전투
│   │   └── index.jsx          # 화면 export
│   │
│   └── ui/                    # UI 컴포넌트
│       ├── HUD.jsx            # HP/EXP/에너지/마나 바
│       ├── DPad.jsx           # 모바일 방향패드
│       ├── MenuButtons.jsx    # 메뉴 버튼 (가방, 장비, 저장 등)
│       ├── Modal.jsx          # 모달 시스템 (인벤토리, 상점, 창고 등)
│       └── index.jsx          # UI export
│
├── data/                      # 게임 데이터
│   ├── items.js               # 아이템 DB (무기, 방어구, 날개 등)
│   ├── monsters.js            # 몬스터 DB + 스프라이트
│   ├── zones.js               # 필드 지역 (초원, 숲, 하늘 등)
│   ├── maps.js                # 맵 데이터 (마을, 집)
│   ├── recipes.js             # 제작 레시피
│   ├── sprites.js             # 플레이어 스프라이트 생성
│   └── index.js               # 데이터 통합 export
│
├── hooks/
│   ├── useKeyboard.jsx        # 키보드 입력 훅
│   └── useCanvas.jsx          # 캔버스 유틸리티
│
└── utils/
    └── storage.js             # LocalStorage 저장/로드
```

### 핵심 상태 구조 (GameContext)
```javascript
{
  screen: "title" | "village" | "field" | "combat" | "house",

  player: {
    level, hp, maxHp, atk, def, exp, nextExp,
    energy, maxEnergy,  // 에너지 시스템
    mana, maxMana,      // 마나 시스템
  },

  inventory: { itemId: count },
  storage: { itemId: count },  // 창고

  equipped: {
    // 각 슬롯은 null 또는 { id: string, enhance: number }
    weapon: { id: 'ironSword', enhance: 3 },  // 강화된 장비 예시
    shield, armor, shoes, accessory,
    wings,  // 날개 슬롯 (하늘 지역 접근용)
  },

  gold: number,  // 골드

  // 위치
  vilPos, fieldPos, housePos, currentZone,

  // 필드 상태
  fieldItems, fieldMonsters, randomBoxes, secretPortals,

  // 전투
  combat, combatLog,
}
```

### 게임 루프
```
타이틀 → 캐릭터 생성/로드 → 마을 → 필드 탐험/전투 → 아이템 수집
                              ↓
                           집 (휴식/창고)
                              ↓
                        마을 (상점/제작)
```

## Implemented Features

### Phase 1: React 기본 구조
- [x] Vite + React 프로젝트 설정
- [x] Context API + useReducer 상태 관리
- [x] 모듈화된 컴포넌트 구조
- [x] Canvas 기반 픽셀 스프라이트 렌더링
- [x] 키보드 + 모바일 DPad 지원

### Phase 2: 에너지 + 마나 시스템
- [x] 이동: 에너지 1 소모
- [x] 필드 공격: 에너지 3 소모
- [x] 전투 공격: 에너지 2 소모
- [x] 스킬 공격: 마나 15 소모 (1.8x 데미지)
- [x] HUD에 에너지/마나 바 표시
- [x] 레벨업 시 에너지/마나 최대치 증가

### Phase 3: 집 + 창고 시스템
- [x] HouseScreen (12x10 맵)
- [x] 침대(B): 완전 회복 (HP/에너지/마나)
- [x] 창고(S): 아이템 보관/인출
- [x] 마을 우물(W): 완전 회복
- [x] StorageModal UI

### Phase 4: 날개 + 하늘 지역
- [x] 깃털 날개 (skyAccess: 1) → 하늘 초원
- [x] 천사 날개 (skyAccess: 2) → 하늘 도시
- [x] 용 날개 (skyAccess: 3) → 모든 하늘 지역 + 전투 보너스
- [x] 날개 제작 레시피
- [x] 지역 진입 시 날개 체크

### Phase 5: 선공격 몬스터 AI
- [x] passive: 플레이어 접촉 시 전투
- [x] aggressive: 2~4칸 감지 시 자동 선공격
- [x] patrol: 플레이어 추적 + 선공격
- [x] 선공격 시 도망 확률 감소 (60% → 30%)
- [x] 몬스터 감지 범위 시각화 (빨간 원)

### Phase 6: 멀티플레이어 시스템
- [x] WebSocket 서버 (server.js, 포트 3001)
- [x] MultiplayerContext 상태 관리
- [x] 실시간 위치 동기화
- [x] 마을/필드에서 다른 플레이어 표시
- [x] 같은 네트워크 멀티플레이어 지원
- [x] 온라인/오프라인 토글 버튼

### Phase 7: 마을 NPC 시스템
- [x] 4명의 마을 주민 (농부, 할머니, 아이, 상인)
- [x] NPC 랜덤 이동 AI (20% 확률로 이동)
- [x] NPC 충돌 시 대화 표시
- [x] NPC 이모지 + 이름 표시

### Phase 8: 전투 및 필드 개선
- [x] 자동 타겟팅 공격 (상하좌우 4방향)
- [x] 몬스터 이동 AI 개선 (patrol: 추적, aggressive: 간헐적 접근)
- [x] 랜덤 박스 구구단 퀴즈 시스템
- [x] 퀴즈 정답 시 보상 (아이템 + 골드)
- [x] 퀴즈 오답 시 수호자 몬스터와 전투
- [x] 비밀 포탈 충돌 처리

### Phase 9: 리니지 스타일 장비 강화
- [x] 강화 시스템 (+0 ~ +10)
- [x] 강화 레벨별 성공 확률 (100%→10%)
- [x] 강화 실패 시 하락/파괴
- [x] 3종류 강화 주문서:
  - 📜 일반 주문서: 기본 확률
  - ✨ 축복 주문서: 실패해도 파괴 안됨
  - 💀 저주 주문서: 성공률 +20%, 실패 시 파괴
- [x] 강화 비용 (100G × 2^레벨)
- [x] 강화 보너스 스탯 (레벨당 공격력/방어력 증가)
- [x] 강화 모달 UI (애니메이션 포함)

### Phase 10: 8방향 부드러운 이동
- [x] 8방향 이동 지원 (Q/E/Z/C 또는 넘패드)
- [x] 키 홀드 시 연속 이동 (100ms 간격)
- [x] 8방향 D-Pad UI (모바일)
- [x] 터치 홀드 시 연속 이동

### Phase 11: 장비 판매 시스템
- [x] 상점 판매 탭 추가
- [x] 인벤토리 아이템 판매
- [x] 장착 중인 장비 판매
- [x] 강화 장비 보너스 가격 (+50%/레벨)
- [x] 장비 판매 모달 UI

### Phase 12: 맵 확장 및 리니지 스타일 개선
- [x] 맵 크기 대폭 확장 (리니지 클래식 스타일)
  - 마을: 20x12 → **30x18** (2.25배 확장)
  - 필드: 20x12 → **30x20** (2.5배 확장)
  - 집: 10x8 → **12x10**
- [x] 타일 크기 조정 (38px → 32px, 더 넓은 시야)
- [x] 장비 시스템 버그 수정
  - 강화된 장비 형식 { id, enhance } 호환성 수정
  - 무기 스프라이트 렌더링 오류 수정
  - 날개 하늘 접근 체크 오류 수정
- [x] 상점 아이템 추가
  - 🗡️ 나무 검 (100G) - 테스트용 무기
  - 💀 저주받은 강화 주문서 (150G)

### 기타 기능
- [x] 자동 저장 (필드 → 마을/집 이동 시)
- [x] 수동 저장 버튼
- [x] 캐릭터 커스터마이징 (머리/옷/신발 색상)
- [x] 레시피 제작 시스템
- [x] 상점 시스템

## Technical Details

### 에너지/마나 소모량
| 행동 | 에너지 | 마나 |
|------|--------|------|
| 이동 (1칸) | 1 | - |
| 필드 공격 | 3 | - |
| 전투 공격 | 2 | - |
| 전투 방어 | 1 | - |
| 스킬 공격 | - | 15 |

### 몬스터 행동 타입
| 타입 | 설명 | aggroRange |
|------|------|------------|
| passive | 접촉 시 전투 | - |
| aggressive | 범위 내 자동 선공 | 2~4칸 |
| patrol | 추적 + 선공 | 2~4칸 |

### 하늘 지역 접근 조건
| 지역 | skyAccess | 필요 날개 |
|------|-----------|----------|
| 하늘 초원 | 1 | 깃털 날개+ |
| 하늘 도시 | 2 | 천사 날개+ |

### 멀티플레이어 서버
| 항목 | 값 |
|------|-----|
| 프로토콜 | WebSocket |
| 기본 포트 | 3001 |
| 메시지 형식 | JSON |

**WebSocket 메시지 타입**:
| 타입 | 방향 | 설명 |
|------|------|------|
| welcome | S→C | 접속 환영 + playerId |
| players | S→C | 모든 플레이어 목록 |
| player_joined | S→C | 새 플레이어 접속 |
| player_moved | S→C | 플레이어 이동 |
| player_left | S→C | 플레이어 퇴장 |
| update_position | C→S | 내 위치 업데이트 |
| update_profile | C→S | 프로필 업데이트 |
| chat | 양방향 | 채팅 메시지 |

### 마을 NPC
| ID | 이름 | 이모지 | 대사 |
|----|------|--------|------|
| farmer | 농부 | 👨‍🌾 | 오늘 날씨가 좋네요! |
| granny | 할머니 | 👵 | 조심히 다녀오렴~ |
| kid | 아이 | 👦 | 같이 놀래요? |
| merchant | 상인 | 🧔 | 좋은 물건 있어요! |

### 구구단 퀴즈 (랜덤 박스)
- **문제**: (2~9) × (1~9) 형태
- **정답 보상**: 랜덤 아이템 + 20~50 골드
- **오답 시**: 박스 수호자 (HP: 30, ATK: 8, DEF: 3)와 전투

### 맵 설정 (MAP_CONFIG)
| 맵 | 가로 | 세로 | 타일 크기 | 총 크기 |
|----|------|------|-----------|---------|
| 마을 | 30 | 18 | 32px | 960x576 |
| 필드 | 30 | 20 | 32px | 960x640 |
| 집 | 12 | 10 | 32px | 384x320 |

### 장비 강화 시스템 (리니지 스타일)
| 현재 레벨 | 성공 확률 | 강화 비용 |
|-----------|-----------|-----------|
| +0 → +1 | 100% | 100G |
| +1 → +2 | 90% | 200G |
| +2 → +3 | 80% | 400G |
| +3 → +4 | 70% | 800G |
| +4 → +5 | 60% | 1,600G |
| +5 → +6 | 50% | 3,200G |
| +6 → +7 | 40% | 6,400G |
| +7 → +8 | 30% | 12,800G |
| +8 → +9 | 20% | 25,600G |
| +9 → +10 | 10% | 51,200G |

**강화 실패 시**:
- +0~+3: 실패만 (수치 유지)
- +4~+6: 강화 수치 -1 하락
- +7~+10: 장비 파괴

**강화 주문서 종류**:
| 종류 | 가격 | 효과 |
|------|------|------|
| 📜 일반 | 200G | 기본 확률 |
| ✨ 축복 | 500G | 실패해도 파괴 안됨 |
| 💀 저주 | 150G | 성공률 +20%, 실패 시 무조건 파괴 |

### 8방향 이동 키 바인딩
| 방향 | 키보드 | 넘패드 |
|------|--------|--------|
| ↑ 위 | W | 8 |
| ↓ 아래 | S | 2 |
| ← 왼쪽 | A | 4 |
| → 오른쪽 | D | 6 |
| ↖ 좌상 | Q | 7 |
| ↗ 우상 | E | 9 |
| ↙ 좌하 | Z | 1 |
| ↘ 우하 | C | 3 |

## Code Patterns

### 상태 업데이트
```javascript
// Context에서 상태와 액션 가져오기
const gameState = useGameState();
const { useEnergy, useMana, addItem, setScreen } = useGameActions();

// 에너지 사용 예시
if (gameState.player.energy >= cost) {
  useEnergy(cost);
  // 행동 수행
}

// 주요 액션들
// - setScreen(screenName): 화면 전환
// - useEnergy(amount): 에너지 소모
// - useMana(amount): 마나 소모
// - addItem(itemId, count): 아이템 추가
// - removeItem(itemId, count): 아이템 제거
// - equipItem(slot, itemId): 장비 착용
// - openModal(type, data): 모달 열기
// - closeModal(): 모달 닫기
```

### 캔버스 렌더링
```javascript
// 스프라이트 그리기
const sprite = generatePlayerSprite(gender, hairColor, clothesColor, shoesColor);
for (let row = 0; row < sprite.length; row++) {
  for (let col = 0; col < sprite[row].length; col++) {
    const color = sprite[row][col];
    if (color && color !== 0) {
      ctx.fillStyle = color;
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}
```

### DPad 이벤트 처리
```javascript
// App.jsx에서 이벤트 발생
const handleMove = (dx, dy) => {
  window.dispatchEvent(new CustomEvent('dpad-move', { detail: { dx, dy } }));
};

// 각 Screen에서 이벤트 수신
useEffect(() => {
  const handleDpadMove = (e) => handleMove(e.detail.dx, e.detail.dy);
  window.addEventListener('dpad-move', handleDpadMove);
  return () => window.removeEventListener('dpad-move', handleDpadMove);
}, [handleMove]);
```

### 멀티플레이어 연결
```javascript
// MultiplayerContext 사용
import { useMultiplayer } from './context/MultiplayerContext';

const {
  connected,        // 연결 상태
  playerId,         // 내 플레이어 ID
  otherPlayers,     // 다른 플레이어들 {id: {screen, vilPos, fieldPos, ...}}
  toggleMultiplayer,// 연결/해제 토글
  updatePosition,   // 위치 업데이트 전송
} = useMultiplayer();

// 위치 동기화
useEffect(() => {
  if (connected) {
    updatePosition(screen, vilPos, fieldPos, currentZone);
  }
}, [connected, screen, vilPos, fieldPos, currentZone]);
```

### NPC 시스템
```javascript
// NPC 상태 초기화
const [npcs, setNpcs] = useState(() =>
  VILLAGE_NPCS.map((npc, idx) => ({
    ...npc,
    x: 3 + idx * 2,
    y: 4 + (idx % 2),
  }))
);

// NPC AI - 20% 확률로 랜덤 이동
useEffect(() => {
  const interval = setInterval(() => {
    setNpcs(prev => prev.map(npc => {
      if (Math.random() > 0.2) return npc;
      // 랜덤 방향 선택 후 유효성 검사
      return { ...npc, x: newX, y: newY };
    }));
  }, 1000);
  return () => clearInterval(interval);
}, []);
```

### 자동 타겟팅 공격
```javascript
// 4방향 몬스터 탐색
const directions = [
  { x: 0, y: -1 },  // 상
  { x: 0, y: 1 },   // 하
  { x: -1, y: 0 },  // 좌
  { x: 1, y: 0 },   // 우
];

for (const dir of directions) {
  const checkX = playerX + dir.x;
  const checkY = playerY + dir.y;
  const idx = fieldMonsters.findIndex(m => m && m.x === checkX && m.y === checkY);
  if (idx >= 0) {
    // 몬스터 발견 - 공격!
    break;
  }
}
```

## Content Guidelines

- 폭력적이지 않은 귀여운 전투 (대상: 만 8세 아이들)
- 직관적인 UI/UX
- 한글 UI
- 이모지 기반 그래픽 + 픽셀 스프라이트
- 방향키/WASD + 터치 DPad 모두 지원

## Server Setup (멀티플레이어)

### 로컬 개발
```bash
# 터미널 1: 멀티플레이어 서버
npm run server

# 터미널 2: 개발 서버 (네트워크 접근)
npm run dev -- --host

# 또는 동시 실행
npm run start
```

### 네트워크 접속 정보
- **게임**: http://[내부IP]:5173
- **WebSocket**: ws://[내부IP]:3001
- 같은 WiFi/네트워크에 연결된 기기에서 접속 가능
