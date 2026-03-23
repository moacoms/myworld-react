import { useEffect, useRef, useCallback, useState } from 'react';
import { useGameState, useGameActions } from '../../context/GameContext';
import { useMultiplayer } from '../../context/MultiplayerContext';
import { useKeyboard } from '../../hooks/useKeyboard';
import { VILLAGE_MAP, MAP_CONFIG, generatePlayerSprite, WEAPON_SPRITES } from '../../data';

const { TILE_SIZE, VILLAGE_COLS, VILLAGE_ROWS } = MAP_CONFIG;

// 마을 주민 NPC 데이터
const VILLAGE_NPCS = [
  { id: 'farmer', name: '농부', emoji: '👨‍🌾', color: '#8B4513', dialogue: '오늘 날씨가 좋네요!' },
  { id: 'granny', name: '할머니', emoji: '👵', color: '#DEB887', dialogue: '조심히 다녀오렴~' },
  { id: 'kid', name: '아이', emoji: '👦', color: '#FFD700', dialogue: '같이 놀래요?' },
  { id: 'merchant', name: '상인', emoji: '🧔', color: '#4169E1', dialogue: '좋은 물건 있어요!' },
];

function VillageScreen() {
  const gameState = useGameState();
  const { setPosition, setScreen, openModal, heal, fullRest } = useGameActions();
  const { connected, otherPlayers, playerId } = useMultiplayer();
  const canvasRef = useRef(null);
  const [notification, setNotification] = useState(null);

  // NPC 상태 초기화
  const [npcs, setNpcs] = useState(() =>
    VILLAGE_NPCS.map((npc, idx) => ({
      ...npc,
      x: 3 + idx * 2,
      y: 4 + (idx % 2),
    }))
  );

  const notify = useCallback((msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2000);
  }, []);

  // NPC 이동 AI
  useEffect(() => {
    if (gameState.screen !== 'village' || gameState.modalType) return;

    const interval = setInterval(() => {
      setNpcs(prevNpcs => prevNpcs.map(npc => {
        // 20% 확률로 이동
        if (Math.random() > 0.2) return npc;

        const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        const newX = npc.x + dir.x;
        const newY = npc.y + dir.y;

        // 유효한 위치인지 확인
        if (newX < 1 || newX >= VILLAGE_COLS - 1 || newY < 1 || newY >= VILLAGE_ROWS - 1) {
          return npc;
        }

        // 벽(나무)이나 건물인지 확인
        const tile = VILLAGE_MAP[newY]?.[newX];
        if (tile === 'T' || tile === 'H' || tile === 'S' || tile === 'C' || tile === 'W') {
          return npc;
        }

        // 플레이어와 겹치는지 확인
        if (gameState.vilPos && newX === gameState.vilPos.x && newY === gameState.vilPos.y) {
          return npc;
        }

        return { ...npc, x: newX, y: newY };
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState.screen, gameState.modalType, gameState.vilPos]);

  // 플레이어 이동 처리
  const handleMove = useCallback((dx, dy) => {
    const nx = gameState.vilPos.x + dx;
    const ny = gameState.vilPos.y + dy;

    // 범위 체크
    if (nx < 0 || nx >= VILLAGE_COLS || ny < 0 || ny >= VILLAGE_ROWS) return;

    const tile = VILLAGE_MAP[ny]?.[nx];

    // 나무(벽)는 이동 불가
    if (tile === 'T') return;

    // 타일 상호작용
    if (tile === 'E' || tile === 'D') {
      openModal('field_select');
      return;
    }
    if (tile === 'H') {
      setScreen('house');
      return;
    }
    if (tile === 'S') {
      openModal('shop');
      return;
    }
    if (tile === 'C') {
      openModal('craft');
      return;
    }
    if (tile === 'W') {
      fullRest();
      notify('⛲ 체력/에너지/마나 회복!');
      return;
    }

    // NPC 충돌 체크 - 대화
    const npc = npcs.find(n => n.x === nx && n.y === ny);
    if (npc) {
      notify(`${npc.emoji} ${npc.name}: "${npc.dialogue}"`);
      return;
    }

    // 이동
    setPosition('village', { x: nx, y: ny });
  }, [gameState.vilPos, setPosition, setScreen, openModal, fullRest, notify, npcs]);

  // 키보드 입력
  useKeyboard(handleMove, null, gameState.screen === 'village' && !gameState.modalType);

  // DPad 이벤트 리스너
  useEffect(() => {
    const handleDpadMove = (e) => {
      if (gameState.screen === 'village' && !gameState.modalType) {
        handleMove(e.detail.dx, e.detail.dy);
      }
    };

    window.addEventListener('dpad-move', handleDpadMove);
    return () => window.removeEventListener('dpad-move', handleDpadMove);
  }, [gameState.screen, gameState.modalType, handleMove]);

  // 캔버스 렌더링
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 맵 그리기
    for (let y = 0; y < VILLAGE_ROWS; y++) {
      for (let x = 0; x < VILLAGE_COLS; x++) {
        const tile = VILLAGE_MAP[y]?.[x] || '.';
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        // 바닥 타일
        ctx.fillStyle = tile === 'T' ? '#3a5a2a' : '#5a8a4a';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // 격자선
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);

        // 오브젝트 이모지
        const emojiMap = {
          H: '🏠', S: '🏪', C: '🔨', W: '⛲',
          F: '🌾', G: '🌸', E: '🚪', D: '🚪', T: '🌳'
        };
        if (emojiMap[tile]) {
          ctx.font = tile === 'T' ? '12px serif' : '18px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(emojiMap[tile], px + TILE_SIZE / 2, py + TILE_SIZE / 2);
        }
      }
    }

    // NPC 그리기
    npcs.forEach(npc => {
      const npcX = npc.x * TILE_SIZE;
      const npcY = npc.y * TILE_SIZE;

      // NPC 몸체 (원형 배경)
      ctx.fillStyle = npc.color || '#888';
      ctx.beginPath();
      ctx.arc(npcX + TILE_SIZE / 2, npcY + TILE_SIZE / 2, TILE_SIZE / 3, 0, Math.PI * 2);
      ctx.fill();

      // NPC 이모지
      ctx.font = '18px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(npc.emoji, npcX + TILE_SIZE / 2, npcY + TILE_SIZE / 2);

      // NPC 이름
      ctx.font = '8px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(npc.name, npcX + TILE_SIZE / 2, npcY + TILE_SIZE - 2);
    });

    // 다른 플레이어 그리기 (멀티플레이어) - 16x16 바람의나라 스타일 스프라이트
    if (connected) {
      Object.entries(otherPlayers).forEach(([id, player]) => {
        if (player.screen !== 'village' || !player.vilPos) return;
        if (parseInt(id) === playerId) return;

        const pColors = player.customColors || {};
        const otherSprite = generatePlayerSprite(
          player.gender || 'boy',
          pColors.hair || '#8B4513',
          pColors.clothes || '#27ae60',
          pColors.shoes || '#8B4513'
        );
        const opx = player.vilPos.x * TILE_SIZE;
        const opy = player.vilPos.y * TILE_SIZE;
        const spriteSize = otherSprite.length || 16;
        const pScale = TILE_SIZE / spriteSize; // 타일에 꽉 차게

        // 반투명 효과
        ctx.globalAlpha = 0.85;
        for (let row = 0; row < otherSprite.length; row++) {
          for (let col = 0; col < otherSprite[row].length; col++) {
            const color = otherSprite[row][col];
            if (color && color !== 0) {
              ctx.fillStyle = color;
              ctx.fillRect(opx + col * pScale, opy + row * pScale, pScale, pScale);
            }
          }
        }
        ctx.globalAlpha = 1;

        // 이름 표시 (향상된 스타일)
        ctx.font = 'bold 10px sans-serif';
        ctx.fillStyle = '#4CAF50';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 4;
        ctx.fillText(player.name || `P${id}`, opx + TILE_SIZE / 2, opy - 5);
        ctx.shadowBlur = 0;
      });
    }

    // 플레이어 그리기 (16x16 바람의나라 스타일 스프라이트)
    const playerSprite = generatePlayerSprite(
      gameState.gender,
      gameState.customColors.hair,
      gameState.customColors.clothes,
      gameState.customColors.shoes
    );
    const px = gameState.vilPos.x * TILE_SIZE;
    const py = gameState.vilPos.y * TILE_SIZE;
    const spriteSize = playerSprite.length || 16;
    const scale = TILE_SIZE / spriteSize; // 타일에 꽉 차게

    // 플레이어 스프라이트
    for (let row = 0; row < playerSprite.length; row++) {
      for (let col = 0; col < playerSprite[row].length; col++) {
        const color = playerSprite[row][col];
        if (color && color !== 0) {
          ctx.fillStyle = color;
          ctx.fillRect(px + col * scale, py + row * scale, scale, scale);
        }
      }
    }

    // 무기 그리기 (12x12 스프라이트)
    const weaponEquip = gameState.equipped.weapon;
    const weaponId = weaponEquip ? (typeof weaponEquip === 'string' ? weaponEquip : weaponEquip.id) : null;
    if (weaponId && WEAPON_SPRITES[weaponId]) {
      const wSprite = WEAPON_SPRITES[weaponId];
      const wSpriteSize = wSprite.length || 12;
      const wScale = (TILE_SIZE * 0.6) / wSpriteSize; // 무기 크기 조절
      const wx = px + TILE_SIZE - wSpriteSize * wScale * 0.3;
      const wy = py + TILE_SIZE * 0.25;

      for (let row = 0; row < wSprite.length; row++) {
        for (let col = 0; col < wSprite[row].length; col++) {
          const color = wSprite[row][col];
          if (color && color !== 0) {
            ctx.fillStyle = color;
            ctx.fillRect(wx + col * wScale, wy + row * wScale, wScale, wScale);
          }
        }
      }
    }
  }, [gameState.vilPos, gameState.gender, gameState.customColors, gameState.equipped.weapon, npcs, connected, otherPlayers, playerId]);

  return (
    <div style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        width={VILLAGE_COLS * TILE_SIZE}
        height={VILLAGE_ROWS * TILE_SIZE}
        style={{ imageRendering: 'pixelated' }}
      />
      {notification && (
        <div className="field-notification">{notification}</div>
      )}
    </div>
  );
}

export default VillageScreen;
