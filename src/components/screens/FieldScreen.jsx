import { useEffect, useRef, useCallback, useState } from 'react';
import { useGameState, useGameActions, getStats } from '../../context/GameContext';
import { useMultiplayer } from '../../context/MultiplayerContext';
import { useKeyboard } from '../../hooks/useKeyboard';
import { darken } from '../../hooks/useCanvas';
import {
  FIELD_ZONES,
  MAP_CONFIG,
  ITEMS_DB,
  MONSTERS,
  MONSTER_SPRITES,
  generatePlayerSprite,
  WEAPON_SPRITES,
} from '../../data';

const { TILE_SIZE, FIELD_COLS, FIELD_ROWS } = MAP_CONFIG;

// 에너지 소모량
const ENERGY_COST = {
  MOVE: 1,
  ATTACK: 3,
  COLLECT: 2,
};

function FieldScreen() {
  const gameState = useGameState();
  const {
    setPosition, setScreen, addItem, useEnergy, removeFieldItem, removeFieldMonster,
    updateMonsterHp, startCombat, setAttacking, setAttackFrame, openModal, gainExp,
    setFieldData, moveMonster, removeRandomBox, removeSecretPortal,
  } = useGameActions();
  const { connected, otherPlayers, playerId } = useMultiplayer();

  const canvasRef = useRef(null);
  const [notification, setNotification] = useState(null);
  const animationRef = useRef(null);

  // 알림 표시
  const notify = useCallback((msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2000);
  }, []);

  // 필드 데이터 초기화
  useEffect(() => {
    const zone = FIELD_ZONES[gameState.currentZone];
    if (!zone) return;

    const items = [];
    for (let i = 0; i < 5; i++) {
      const res = zone.resources[Math.floor(Math.random() * zone.resources.length)];
      items.push({
        id: res,
        x: 2 + Math.floor(Math.random() * (FIELD_COLS - 4)),
        y: 2 + Math.floor(Math.random() * (FIELD_ROWS - 4)),
      });
    }

    const monsters = [];
    for (let i = 0; i < 4; i++) {
      const monsterId = zone.monsters[Math.floor(Math.random() * zone.monsters.length)];
      const monsterData = MONSTERS[monsterId];
      if (monsterData) {
        monsters.push({
          id: monsterId,
          ...monsterData,
          currentHp: monsterData.hp,
          x: 2 + Math.floor(Math.random() * (FIELD_COLS - 4)),
          y: 2 + Math.floor(Math.random() * (FIELD_ROWS - 4)),
          patrolIndex: 0,
        });
      }
    }

    const boxes = [];
    if (Math.random() < 0.3) {
      boxes.push({
        x: 2 + Math.floor(Math.random() * (FIELD_COLS - 4)),
        y: 2 + Math.floor(Math.random() * (FIELD_ROWS - 4)),
      });
    }

    const portals = [];
    if (Math.random() < 0.2) {
      portals.push({
        x: 2 + Math.floor(Math.random() * (FIELD_COLS - 4)),
        y: 2 + Math.floor(Math.random() * (FIELD_ROWS - 4)),
      });
    }

    setFieldData({ items, monsters, boxes, portals });
  }, [gameState.currentZone, setFieldData]);

  // 몬스터 AI - 이동 및 선공격
  useEffect(() => {
    if (gameState.screen !== 'field' || gameState.combat || gameState.modalType) return;

    const interval = setInterval(() => {
      const monsters = gameState.fieldMonsters || [];
      const fp = gameState.fieldPos;
      if (!fp) return;

      monsters.forEach((monster, idx) => {
        if (!monster) return;

        const dx = fp.x - monster.x;
        const dy = fp.y - monster.y;
        const distance = Math.abs(dx) + Math.abs(dy);

        // 선공격 몬스터 - 범위 내 플레이어 감지 시 전투
        if (monster.behavior === 'aggressive' || monster.behavior === 'patrol') {
          if (distance <= (monster.aggroRange || 2)) {
            startCombat({
              monster: { ...monster, idx },
              monsterHp: monster.currentHp,
              turn: 'player',
              isAggressive: true,
            });
            return;
          }
        }

        // 몬스터 이동
        let newX = monster.x;
        let newY = monster.y;

        if (monster.behavior === 'patrol' && distance < 8) {
          // 추적형: 플레이어 방향으로 이동
          if (Math.random() < 0.5) {
            newX = monster.x + Math.sign(dx);
          } else {
            newY = monster.y + Math.sign(dy);
          }
        } else if (monster.behavior === 'aggressive' && distance < 6) {
          // 공격형: 가끔 플레이어 방향으로 이동
          if (Math.random() < 0.3) {
            if (Math.random() < 0.5) {
              newX = monster.x + Math.sign(dx);
            } else {
              newY = monster.y + Math.sign(dy);
            }
          }
        } else {
          // 일반/passive: 랜덤 이동
          if (Math.random() < 0.2) {
            const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
            const dir = dirs[Math.floor(Math.random() * dirs.length)];
            newX = monster.x + dir.x;
            newY = monster.y + dir.y;
          }
        }

        // 유효한 위치인지 확인 후 이동
        if (newX > 0 && newX < FIELD_COLS - 1 && newY > 0 && newY < FIELD_ROWS - 1) {
          // 다른 몬스터나 플레이어와 겹치지 않는지 확인
          const collision = monsters.some((m, i) => i !== idx && m && m.x === newX && m.y === newY);
          const playerCollision = (newX === fp.x && newY === fp.y);
          if (!collision && !playerCollision && (newX !== monster.x || newY !== monster.y)) {
            moveMonster(idx, newX, newY);
          }
        }
      });
    }, 800);

    return () => clearInterval(interval);
  }, [gameState.screen, gameState.combat, gameState.modalType, gameState.fieldMonsters, gameState.fieldPos, startCombat, moveMonster]);

  // 플레이어 이동
  const handleMove = useCallback((dx, dy) => {
    if (!gameState.player || !gameState.fieldPos) return;

    // 이동 방향 저장 (공격 방향으로 사용)
    if (dx !== 0 || dy !== 0) {
      setAttacking(false, { x: dx, y: dy });
    }

    if (gameState.player.energy < ENERGY_COST.MOVE) {
      notify('⚡ 에너지가 부족합니다!');
      return;
    }

    const nx = gameState.fieldPos.x + dx;
    const ny = gameState.fieldPos.y + dy;

    if (nx <= 0 || nx >= FIELD_COLS - 1 || ny <= 0 || ny >= FIELD_ROWS - 1) return;

    useEnergy(ENERGY_COST.MOVE);

    const fieldItems = gameState.fieldItems || [];
    const itemIdx = fieldItems.findIndex(item => item && item.x === nx && item.y === ny);
    if (itemIdx >= 0) {
      const item = fieldItems[itemIdx];
      const itemData = ITEMS_DB[item.id];
      addItem(item.id);
      removeFieldItem(itemIdx);
      if (itemData) {
        notify(`${itemData.emoji} ${itemData.name} 획득!`);
      }
    }

    const fieldMonsters = gameState.fieldMonsters || [];
    const monsterIdx = fieldMonsters.findIndex(m => m && m.x === nx && m.y === ny);
    if (monsterIdx >= 0) {
      const monster = fieldMonsters[monsterIdx];
      if (monster) {
        const combatData = {
          monster: { ...monster, idx: monsterIdx },
          monsterHp: monster.currentHp || monster.hp,
          turn: 'player',
        };
        startCombat(combatData);
      }
      return;
    }

    // 랜덤 박스 충돌 (구구단 퀴즈)
    const randomBoxes = gameState.randomBoxes || [];
    const boxIdx = randomBoxes.findIndex(b => b && b.x === nx && b.y === ny);
    if (boxIdx >= 0) {
      setPosition('field', { x: nx, y: ny });
      const a = 2 + Math.floor(Math.random() * 8); // 2~9
      const b = 1 + Math.floor(Math.random() * 9); // 1~9
      openModal('quiz', { boxIdx, a, b, answer: a * b });
      return;
    }

    // 비밀 포탈 충돌 (비밀 보스)
    const secretPortals = gameState.secretPortals || [];
    const portalIdx = secretPortals.findIndex(p => p && p.x === nx && p.y === ny);
    if (portalIdx >= 0) {
      setPosition('field', { x: nx, y: ny });
      removeSecretPortal(portalIdx);

      const zone = FIELD_ZONES[gameState.currentZone];
      const bossId = zone?.secretBoss;
      const boss = MONSTERS[bossId];

      if (boss) {
        notify(`✨ 비밀 공간 발견! ${boss.name}(이)가 나타났다!`);
        setTimeout(() => {
          startCombat({
            monster: {
              ...boss,
              id: bossId,
              hp: Math.floor(boss.hp * 1.5),
              atk: boss.atk + 2,
              currentHp: Math.floor(boss.hp * 1.5),
              isSecretBoss: true
            },
            monsterHp: Math.floor(boss.hp * 1.5),
            turn: 'player',
          });
        }, 500);
      }
      return;
    }

    setPosition('field', { x: nx, y: ny });
  }, [gameState.fieldPos, gameState.player, gameState.fieldItems, gameState.fieldMonsters,
      setPosition, useEnergy, addItem, removeFieldItem, startCombat, setAttacking, notify]);

  // 필드 공격 - 가장 가까운 몬스터 자동 타겟
  const handleAttack = useCallback(() => {
    if (!gameState.player || !gameState.fieldPos) return;
    if (gameState.attacking) return;
    if (gameState.player.energy < ENERGY_COST.ATTACK) {
      notify('⚡ 에너지가 부족합니다!');
      return;
    }

    const px = gameState.fieldPos.x;
    const py = gameState.fieldPos.y;
    const fieldMonsters = gameState.fieldMonsters || [];

    // 4방향(상하좌우) + 대각선까지 검사해서 가장 가까운 몬스터 찾기
    const directions = [
      { x: 0, y: -1 }, // 위
      { x: 0, y: 1 },  // 아래
      { x: -1, y: 0 }, // 왼쪽
      { x: 1, y: 0 },  // 오른쪽
    ];

    let targetMonster = null;
    let targetIdx = -1;
    let targetDir = gameState.attackDir || { x: 1, y: 0 };

    // 인접한 몬스터 찾기
    for (const dir of directions) {
      const checkX = px + dir.x;
      const checkY = py + dir.y;
      const idx = fieldMonsters.findIndex(m => m && m.x === checkX && m.y === checkY);
      if (idx >= 0) {
        targetMonster = fieldMonsters[idx];
        targetIdx = idx;
        targetDir = dir;
        break;
      }
    }

    setAttacking(true, targetDir);
    useEnergy(ENERGY_COST.ATTACK);

    if (targetMonster && targetIdx >= 0) {
      const { atk } = getStats(gameState);
      const monsterAtk = targetMonster.atk || 0;
      const damage = Math.max(1, atk - Math.floor(monsterAtk / 4));
      const newHp = (targetMonster.currentHp || targetMonster.hp || 10) - damage;

      if (newHp <= 0) {
        removeFieldMonster(targetIdx);
        gainExp(targetMonster.exp || 10);
        notify(`${targetMonster.emoji || '👾'} 처치! +${targetMonster.exp || 10} EXP`);

        if (targetMonster.drops) {
          targetMonster.drops.forEach(drop => {
            if (Math.random() < (drop.chance || 0)) {
              addItem(drop.id);
              const dropItem = ITEMS_DB[drop.id];
              if (dropItem) {
                notify(`${dropItem.emoji} 드롭!`);
              }
            }
          });
        }
      } else {
        updateMonsterHp(targetIdx, newHp);
      }
    }

    // 공격 애니메이션
    let frame = 0;
    const animate = () => {
      frame++;
      setAttackFrame(frame);
      if (frame < 8) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setAttacking(false, targetDir);
        setAttackFrame(0);
      }
    };
    animationRef.current = requestAnimationFrame(animate);
  }, [gameState, setAttacking, setAttackFrame, useEnergy, updateMonsterHp, removeFieldMonster,
      gainExp, addItem, notify]);

  // 키보드 입력
  useKeyboard(handleMove, handleAttack, gameState.screen === 'field' && !gameState.combat && !gameState.modalType);

  // DPad 이벤트 리스너
  useEffect(() => {
    const handleDpadMove = (e) => {
      if (gameState.screen === 'field' && !gameState.combat && !gameState.modalType) {
        handleMove(e.detail.dx, e.detail.dy);
      }
    };

    const handleDpadAttack = () => {
      if (gameState.screen === 'field' && !gameState.combat && !gameState.modalType) {
        handleAttack();
      }
    };

    window.addEventListener('dpad-move', handleDpadMove);
    window.addEventListener('dpad-attack', handleDpadAttack);
    return () => {
      window.removeEventListener('dpad-move', handleDpadMove);
      window.removeEventListener('dpad-attack', handleDpadAttack);
    };
  }, [gameState.screen, gameState.combat, gameState.modalType, handleMove, handleAttack]);

  // 캔버스 렌더링
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const zone = FIELD_ZONES[gameState.currentZone];
    if (!zone) return;

    const fp = gameState.fieldPos;
    if (!fp) return;

    const time = Date.now();

    // 캔버스 초기화
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 맵 그리기
    for (let y = 0; y < FIELD_ROWS; y++) {
      for (let x = 0; x < FIELD_COLS; x++) {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        const isBorder = y === 0 || y === FIELD_ROWS - 1 || x === 0 || x === FIELD_COLS - 1;

        ctx.fillStyle = isBorder ? darken(zone.bg, 0.4) : zone.bg;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);

        if (isBorder) {
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        } else if (Math.sin(x * 7 + y * 13) > 0.7) {
          ctx.font = '10px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(['🌱', '🍀', '🌿'][(x + y) % 3], px + TILE_SIZE / 2, py + TILE_SIZE / 2);
        }
      }
    }

    // 비밀 포탈
    const portals = gameState.secretPortals || [];
    portals.forEach(p => {
      if (!p || p.x === undefined || p.y === undefined) return;
      const alpha = 0.5 + Math.sin(time / 150) * 0.5;
      const px = p.x * TILE_SIZE;
      const py = p.y * TILE_SIZE;

      ctx.fillStyle = `rgba(148, 0, 211, ${alpha * 0.4})`;
      ctx.fillRect(px - 2, py - 2, TILE_SIZE + 4, TILE_SIZE + 4);

      ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
      ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      ctx.font = `${20 + Math.sin(time / 200) * 4}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🌟', px + TILE_SIZE / 2, py + TILE_SIZE / 2);
    });

    // 랜덤 박스
    const boxes = gameState.randomBoxes || [];
    boxes.forEach(b => {
      if (!b || b.x === undefined || b.y === undefined) return;
      const bounce = Math.sin(time / 300) * 2;
      ctx.font = '20px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎁', b.x * TILE_SIZE + TILE_SIZE / 2, b.y * TILE_SIZE + bounce + TILE_SIZE / 2);
    });

    // 아이템
    const items = gameState.fieldItems || [];
    items.forEach(item => {
      if (!item || item.x === undefined || item.y === undefined) return;
      const itemData = ITEMS_DB[item.id];
      if (!itemData) return;
      ctx.font = '16px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(itemData.emoji || '❓', item.x * TILE_SIZE + TILE_SIZE / 2, item.y * TILE_SIZE + TILE_SIZE / 2);
    });

    // 몬스터 (16x16 스프라이트)
    const monsters = gameState.fieldMonsters || [];
    monsters.forEach(m => {
      if (!m || m.x === undefined || m.y === undefined) return;

      const sprite = MONSTER_SPRITES[m.id];
      const mx = m.x * TILE_SIZE;
      const my = m.y * TILE_SIZE;

      if (sprite) {
        const spriteSize = sprite.length || 16;
        const scale = TILE_SIZE / spriteSize; // 타일에 꽉 차게
        const offsetX = mx;
        const offsetY = my;

        for (let row = 0; row < sprite.length; row++) {
          for (let col = 0; col < sprite[row].length; col++) {
            const color = sprite[row][col];
            if (color && color !== 0) {
              ctx.fillStyle = color;
              ctx.fillRect(offsetX + col * scale, offsetY + row * scale, scale, scale);
            }
          }
        }
      } else {
        ctx.font = '18px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.emoji || '👾', mx + TILE_SIZE / 2, my + TILE_SIZE / 2);
      }

      // HP 바
      const hpX = mx + 3;
      const hpY = my + TILE_SIZE - 5;
      ctx.fillStyle = '#333';
      ctx.fillRect(hpX, hpY, TILE_SIZE - 6, 3);
      ctx.fillStyle = '#f44';
      const maxHp = m.hp || 1;
      const currentHp = m.currentHp || 0;
      ctx.fillRect(hpX, hpY, (TILE_SIZE - 6) * (currentHp / maxHp), 3);

      // 선공격 몬스터 표시
      if (m.behavior === 'aggressive' || m.behavior === 'patrol') {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(mx + TILE_SIZE / 2, my + TILE_SIZE / 2, TILE_SIZE * (m.aggroRange || 2), 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 다른 플레이어 그리기 (멀티플레이어) - 16x16 바람의나라 스타일 스프라이트
    if (connected) {
      Object.entries(otherPlayers).forEach(([id, player]) => {
        if (player.screen !== 'field' || !player.fieldPos) return;
        if (player.currentZone !== gameState.currentZone) return;
        if (parseInt(id) === playerId) return;

        const pColors = player.customColors || {};
        const otherSprite = generatePlayerSprite(
          player.gender || 'boy',
          pColors.hair || '#8B4513',
          pColors.clothes || '#27ae60',
          pColors.shoes || '#8B4513'
        );
        const spriteSize = otherSprite.length || 16;
        const pScale = TILE_SIZE / spriteSize; // 타일에 꽉 차게
        const opx = player.fieldPos.x * TILE_SIZE;
        const opy = player.fieldPos.y * TILE_SIZE;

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
        ctx.fillText(player.name || `P${id}`, player.fieldPos.x * TILE_SIZE + TILE_SIZE / 2, player.fieldPos.y * TILE_SIZE - 5);
        ctx.shadowBlur = 0;
      });
    }

    // 플레이어 (16x16 바람의나라 스타일 스프라이트)
    const colors = gameState.customColors || {};
    const playerSprite = generatePlayerSprite(
      gameState.gender || 'boy',
      colors.hair || '#8B4513',
      colors.clothes || '#4169E1',
      colors.shoes || '#8B4513'
    );
    const spriteSize = playerSprite.length || 16;
    const scale = TILE_SIZE / spriteSize; // 타일에 꽉 차게
    let attackOffsetX = 0;
    let attackOffsetY = 0;

    if (gameState.attacking && gameState.attackFrame < 6) {
      const frame = gameState.attackFrame;
      const dir = gameState.attackDir || { x: 1, y: 0 };
      attackOffsetX = dir.x * (frame < 3 ? frame * 3 : (6 - frame) * 3);
      attackOffsetY = dir.y * (frame < 3 ? frame * 3 : (6 - frame) * 3);
    }

    const offsetX = fp.x * TILE_SIZE;
    const offsetY = fp.y * TILE_SIZE;

    for (let row = 0; row < playerSprite.length; row++) {
      for (let col = 0; col < playerSprite[row].length; col++) {
        const color = playerSprite[row][col];
        if (color && color !== 0) {
          ctx.fillStyle = color;
          ctx.fillRect(
            offsetX + col * scale + attackOffsetX,
            offsetY + row * scale + attackOffsetY,
            scale,
            scale
          );
        }
      }
    }

    // 무기 (12x12 스프라이트)
    const weaponEquip = gameState.equipped?.weapon;
    const weaponId = weaponEquip ? (typeof weaponEquip === 'string' ? weaponEquip : weaponEquip.id) : null;
    if (weaponId && WEAPON_SPRITES[weaponId]) {
      const wSprite = WEAPON_SPRITES[weaponId];
      const wSpriteSize = wSprite.length || 12;
      const wScale = (TILE_SIZE * 0.6) / wSpriteSize; // 무기 크기 조절
      let wx = offsetX + TILE_SIZE - wSpriteSize * wScale * 0.3 + attackOffsetX;
      let wy = offsetY + TILE_SIZE * 0.25 + attackOffsetY;

      if (gameState.attacking && gameState.attackFrame < 6) {
        const dir = gameState.attackDir || { x: 1, y: 0 };
        wx += dir.x * 12;
        wy += dir.y * 12;
      }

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

    // 공격 이펙트
    if (gameState.attacking) {
      const dir = gameState.attackDir || { x: 1, y: 0 };
      const effectX = fp.x * TILE_SIZE + TILE_SIZE / 2 + dir.x * TILE_SIZE;
      const effectY = fp.y * TILE_SIZE + TILE_SIZE / 2 + dir.y * TILE_SIZE;

      ctx.save();
      ctx.globalAlpha = 1 - (gameState.attackFrame || 0) / 8;
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(effectX, effectY, 8 + (gameState.attackFrame || 0) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, [gameState, connected, otherPlayers, playerId]);

  return (
    <div style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        width={FIELD_COLS * TILE_SIZE}
        height={FIELD_ROWS * TILE_SIZE}
        style={{ imageRendering: 'pixelated' }}
      />
      {notification && (
        <div className="field-notification">{notification}</div>
      )}
    </div>
  );
}

export default FieldScreen;
