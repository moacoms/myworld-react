import { useEffect, useRef, useCallback, useState } from 'react';
import { useGameState, useGameActions } from '../../context/GameContext';
import { useKeyboard } from '../../hooks/useKeyboard';
import { HOUSE_MAP, MAP_CONFIG, generatePlayerSprite } from '../../data';

const { TILE_SIZE, HOUSE_COLS, HOUSE_ROWS } = MAP_CONFIG;

function HouseScreen() {
  const gameState = useGameState();
  const { setPosition, setScreen, fullRest, openModal } = useGameActions();
  const canvasRef = useRef(null);
  const [notification, setNotification] = useState(null);

  const notify = useCallback((msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2000);
  }, []);

  // 플레이어 이동
  const handleMove = useCallback((dx, dy) => {
    const nx = gameState.housePos.x + dx;
    const ny = gameState.housePos.y + dy;

    // 범위 체크
    if (nx < 0 || nx >= HOUSE_COLS || ny < 0 || ny >= HOUSE_ROWS) return;

    const tile = HOUSE_MAP[ny]?.[nx];

    // 벽은 이동 불가
    if (tile === 'W') return;

    // 출구
    if (tile === 'D') {
      setScreen('village');
      return;
    }

    // 침대 (휴식)
    if (tile === 'B') {
      fullRest();
      notify('🛏️ 푹 쉬었습니다! 체력/에너지/마나 완전 회복!');
      return;
    }

    // 창고
    if (tile === 'S') {
      openModal('storage');
      return;
    }

    // 이동
    setPosition('house', { x: nx, y: ny });
  }, [gameState.housePos, setPosition, setScreen, fullRest, openModal, notify]);

  // 키보드 입력
  useKeyboard(handleMove, null, gameState.screen === 'house' && !gameState.modalType);

  // DPad 이벤트 리스너
  useEffect(() => {
    const handleDpadMove = (e) => {
      if (gameState.screen === 'house' && !gameState.modalType) {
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
    for (let y = 0; y < HOUSE_ROWS; y++) {
      for (let x = 0; x < HOUSE_COLS; x++) {
        const tile = HOUSE_MAP[y]?.[x] || '.';
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        // 바닥/벽 색상
        ctx.fillStyle = tile === 'W' ? '#5a4a3a' : '#8B7355';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // 격자선
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);

        // 오브젝트 이모지
        const emojiMap = {
          B: '🛏️',  // 침대
          S: '📦',  // 창고
          D: '🚪',  // 출구
        };
        if (emojiMap[tile]) {
          ctx.font = '20px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(emojiMap[tile], px + TILE_SIZE / 2, py + TILE_SIZE / 2);
        }
      }
    }

    // 플레이어 그리기 (16x16 바람의나라 스타일 스프라이트)
    const playerSprite = generatePlayerSprite(
      gameState.gender,
      gameState.customColors.hair,
      gameState.customColors.clothes,
      gameState.customColors.shoes
    );
    const px = gameState.housePos.x * TILE_SIZE;
    const py = gameState.housePos.y * TILE_SIZE;
    const spriteSize = playerSprite.length || 16;
    const scale = TILE_SIZE / spriteSize; // 타일에 꽉 차게

    for (let row = 0; row < playerSprite.length; row++) {
      for (let col = 0; col < playerSprite[row].length; col++) {
        const color = playerSprite[row][col];
        if (color && color !== 0) {
          ctx.fillStyle = color;
          ctx.fillRect(px + col * scale, py + row * scale, scale, scale);
        }
      }
    }
  }, [gameState.housePos, gameState.gender, gameState.customColors]);

  return (
    <div style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        width={HOUSE_COLS * TILE_SIZE}
        height={HOUSE_ROWS * TILE_SIZE}
        style={{ imageRendering: 'pixelated' }}
      />
      <div className="house-hint">
        🛏️ 침대: 완전 회복 | 📦 창고: 아이템 보관 | 🚪 출구: 마을로
      </div>
      {notification && (
        <div className="house-notification">{notification}</div>
      )}
    </div>
  );
}

export default HouseScreen;
