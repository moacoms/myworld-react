import { useEffect, useRef, useCallback, useState } from 'react';
import { useGameState, useGameActions, getStats } from '../../context/GameContext';
import { ITEMS_DB, MONSTER_SPRITES, generatePlayerSprite } from '../../data';
import { drawPixelSpriteOnCanvas } from '../../hooks/useCanvas';
import './CombatScreen.css';

// 전투 에너지/마나 소모
const COMBAT_COST = {
  ATTACK: 2,
  SKILL: 15,
  DEFEND: 1,
};

function CombatScreen() {
  const gameState = useGameState();
  const {
    endCombat, setScreen, takeDamage, heal, gainExp, addItem, useMana, useEnergy,
    addCombatLog, updateCombat, removeFieldMonster,
  } = useGameActions();

  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shakeMonster, setShakeMonster] = useState(false);
  const [shakePlayer, setShakePlayer] = useState(false);

  const playerCanvasRef = useRef(null);
  const monsterCanvasRef = useRef(null);
  const monsterTurnRef = useRef(null);

  const combat = gameState.combat;
  const monster = combat?.monster;

  // 스프라이트 그리기 (16x16 바람의나라 스타일)
  useEffect(() => {
    if (!combat) return;

    // 플레이어 스프라이트 (16x16 → 80x80 캔버스에 맞게 스케일)
    if (playerCanvasRef.current) {
      const ctx = playerCanvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, 80, 80);
      const colors = gameState.customColors || {};
      const sprite = generatePlayerSprite(
        gameState.gender || 'boy',
        colors.hair || '#8B4513',
        colors.clothes || '#4169E1',
        colors.shoes || '#8B4513'
      );
      const spriteSize = sprite.length || 16;
      const scale = 64 / spriteSize; // 64px 크기로 (80px 캔버스 중앙에)
      drawPixelSpriteOnCanvas(ctx, sprite, 8, 8, scale);
    }

    // 몬스터 스프라이트 (16x16 → 80x80 캔버스에 맞게 스케일)
    if (monsterCanvasRef.current && monster) {
      const ctx = monsterCanvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, 80, 80);
      const sprite = MONSTER_SPRITES[monster.id];
      if (sprite) {
        const spriteSize = sprite.length || 16;
        const scale = 64 / spriteSize; // 64px 크기로
        drawPixelSpriteOnCanvas(ctx, sprite, 8, 8, scale);
      }
    }
  }, [combat, monster, gameState.gender, gameState.customColors?.hair, gameState.customColors?.clothes, gameState.customColors?.shoes]);

  // 플레이어 사망 처리
  const handlePlayerDeath = useCallback(() => {
    addCombatLog('💀 패배... 마을로 돌아갑니다.');
    setTimeout(() => {
      endCombat();
      const maxHp = gameState.player?.maxHp || 100;
      heal(Math.floor(maxHp / 2));
      setScreen('village');
    }, 2000);
  }, [addCombatLog, endCombat, heal, gameState.player?.maxHp, setScreen]);

  // 전투 종료 처리
  const finishCombat = useCallback((victory) => {
    if (victory && monster) {
      gainExp(monster.exp);
      addCombatLog(`🎉 승리! +${monster.exp} EXP`);

      monster.drops?.forEach(drop => {
        if (Math.random() < drop.chance) {
          addItem(drop.id);
          const item = ITEMS_DB[drop.id];
          if (item) {
            addCombatLog(`${item.emoji} ${item.name} 드롭!`);
          }
        }
      });

      if (monster.idx !== undefined) {
        removeFieldMonster(monster.idx);
      }
    }

    setTimeout(() => {
      endCombat();
      setScreen('field');
    }, 1500);
  }, [monster, gainExp, addItem, addCombatLog, removeFieldMonster, endCombat, setScreen]);

  // 몬스터 턴 (먼저 정의)
  const monsterTurn = useCallback((playerDefending = false) => {
    if (!monster || !gameState.player) return;

    setIsPlayerTurn(false);

    setTimeout(() => {
      const { def } = getStats(gameState);
      let damage = Math.max(1, monster.atk - def + Math.floor(Math.random() * 3));

      if (playerDefending || combat?.playerDefending) {
        damage = Math.floor(damage / 2);
        addCombatLog(`🛡️ 방어! ${monster.emoji} ${damage} 데미지`);
      } else {
        addCombatLog(`${monster.emoji} ${damage} 데미지!`);
      }

      setShakePlayer(true);
      setTimeout(() => setShakePlayer(false), 300);

      takeDamage(damage);
      updateCombat({ playerDefending: false });

      if (gameState.player.hp - damage <= 0) {
        handlePlayerDeath();
        return;
      }

      setIsAnimating(false);
      setIsPlayerTurn(true);
    }, 600);
  }, [gameState, monster, combat?.playerDefending, addCombatLog, takeDamage, updateCombat, handlePlayerDeath]);

  // ref 업데이트
  useEffect(() => {
    monsterTurnRef.current = monsterTurn;
  }, [monsterTurn]);

  // 일반 공격
  const handleAttack = useCallback(() => {
    if (!isPlayerTurn || isAnimating || !combat || !monster) return;

    if (gameState.player.energy < COMBAT_COST.ATTACK) {
      addCombatLog('⚡ 에너지가 부족합니다!');
      return;
    }

    setIsAnimating(true);
    useEnergy(COMBAT_COST.ATTACK);

    const { atk } = getStats(gameState);
    const damage = Math.max(1, atk - Math.floor(monster.atk / 4) + Math.floor(Math.random() * 3));
    const newMonsterHp = Math.max(0, combat.monsterHp - damage);

    setShakeMonster(true);
    setTimeout(() => setShakeMonster(false), 300);

    addCombatLog(`⚔️ ${damage} 데미지!`);
    updateCombat({ monsterHp: newMonsterHp });

    if (newMonsterHp <= 0) {
      finishCombat(true);
      setIsAnimating(false);
      return;
    }

    setTimeout(() => {
      monsterTurnRef.current?.();
    }, 800);
  }, [isPlayerTurn, isAnimating, combat, gameState, monster, useEnergy, addCombatLog, updateCombat, finishCombat]);

  // 스킬 공격
  const handleSkill = useCallback(() => {
    if (!isPlayerTurn || isAnimating || !combat || !monster) return;

    if (gameState.player.mana < COMBAT_COST.SKILL) {
      addCombatLog('🔮 마나가 부족합니다!');
      return;
    }

    setIsAnimating(true);
    useMana(COMBAT_COST.SKILL);

    const { atk } = getStats(gameState);
    const damage = Math.max(1, Math.floor(atk * 1.8) + Math.floor(Math.random() * 5));
    const newMonsterHp = Math.max(0, combat.monsterHp - damage);

    setShakeMonster(true);
    setTimeout(() => setShakeMonster(false), 300);

    addCombatLog(`✨ 스킬! ${damage} 데미지!`);
    updateCombat({ monsterHp: newMonsterHp });

    if (newMonsterHp <= 0) {
      finishCombat(true);
      setIsAnimating(false);
      return;
    }

    setTimeout(() => {
      monsterTurnRef.current?.();
    }, 800);
  }, [isPlayerTurn, isAnimating, combat, monster, gameState, useMana, addCombatLog, updateCombat, finishCombat]);

  // 방어
  const handleDefend = useCallback(() => {
    if (!isPlayerTurn || isAnimating || !combat || !monster) return;

    setIsAnimating(true);
    useEnergy(COMBAT_COST.DEFEND);

    addCombatLog('🛡️ 방어 자세!');
    updateCombat({ playerDefending: true });

    setTimeout(() => {
      monsterTurnRef.current?.(true);
    }, 500);
  }, [isPlayerTurn, isAnimating, combat, monster, useEnergy, addCombatLog, updateCombat]);

  // 도망
  const handleRun = useCallback(() => {
    if (!isPlayerTurn || isAnimating || !combat) return;

    const runChance = combat?.isAggressive ? 0.3 : 0.6;

    if (Math.random() < runChance) {
      addCombatLog('🏃 도망 성공!');
      setTimeout(() => {
        endCombat();
        setScreen('field');
      }, 500);
    } else {
      addCombatLog('❌ 도망 실패!');
      setIsAnimating(true);
      setTimeout(() => {
        monsterTurnRef.current?.();
      }, 500);
    }
  }, [isPlayerTurn, isAnimating, combat, addCombatLog, endCombat, setScreen]);

  if (!combat || !monster || !gameState.player) return null;

  const { atk, def } = getStats(gameState);
  const player = gameState.player;

  return (
    <div className="combat-screen">
      {/* 플레이어 HUD */}
      <div className="combat-hud">
        <span className="combat-name">{gameState.playerName || '플레이어'}</span>
        <span className="combat-level">Lv.{player.level || 1}</span>
        <span className="combat-hp">❤️ {player.hp || 0}/{player.maxHp || 100}</span>
        <span className="combat-energy">⚡ {player.energy || 0}</span>
        <span className="combat-mana">🔮 {player.mana || 0}</span>
        <span className="combat-stats">⚔{atk} 🛡{def}</span>
      </div>

      {/* 몬스터 */}
      <div className={`combat-monster ${shakeMonster ? 'shake' : ''}`}>
        <div className="monster-name">{monster.emoji} {monster.name}</div>
        <canvas ref={monsterCanvasRef} width={80} height={80} />
        <div className="monster-hp-bar">
          <div
            className="monster-hp-fill"
            style={{ width: `${(combat.monsterHp / (monster.hp || 1)) * 100}%` }}
          />
        </div>
        <div className="monster-hp-text">
          HP: {combat.monsterHp || 0}/{monster.hp || 0}
        </div>
      </div>

      {/* VS */}
      <div className="combat-vs">VS</div>

      {/* 플레이어 */}
      <div className={`combat-player ${shakePlayer ? 'shake' : ''}`}>
        <canvas ref={playerCanvasRef} width={80} height={80} />
      </div>

      {/* 전투 로그 */}
      <div className="combat-log">
        {gameState.combatLog.slice(-5).map((log, i) => (
          <div key={i} className={i === gameState.combatLog.length - 1 ? 'latest' : ''}>
            {log}
          </div>
        ))}
      </div>

      {/* 액션 버튼 */}
      <div className="combat-btns">
        <button
          className="action-btn attack"
          onClick={handleAttack}
          disabled={!isPlayerTurn || isAnimating}
        >
          ⚔️ 공격
        </button>
        <button
          className="action-btn skill"
          onClick={handleSkill}
          disabled={!isPlayerTurn || isAnimating || gameState.player.mana < COMBAT_COST.SKILL}
        >
          ✨ 스킬
        </button>
        <button
          className="action-btn defend"
          onClick={handleDefend}
          disabled={!isPlayerTurn || isAnimating}
        >
          🛡️ 방어
        </button>
        <button
          className="action-btn run"
          onClick={handleRun}
          disabled={!isPlayerTurn || isAnimating}
        >
          🏃 도망
        </button>
      </div>

      {/* 선공격 경고 */}
      {combat.isAggressive && (
        <div className="aggressive-warning">
          ⚠️ 선공격! 도망 확률 감소
        </div>
      )}
    </div>
  );
}

export default CombatScreen;
