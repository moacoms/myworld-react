import { useGameState, getStats } from '../../context/GameContext';
import './HUD.css';

function HUD() {
  const gameState = useGameState();
  const { player, playerName, gold } = gameState;

  if (!player) return null;

  const { atk, def } = getStats(gameState);
  const hpPercent = (player.hp / player.maxHp) * 100;
  const expPercent = (player.exp / player.nextExp) * 100;
  const energyPercent = (player.energy / player.maxEnergy) * 100;
  const manaPercent = (player.mana / player.maxMana) * 100;

  // HP 바 색상
  const hpColor = hpPercent > 50 ? '#4CAF50' : hpPercent > 25 ? '#FF9800' : '#f44336';

  return (
    <div className="hud">
      <span className="hud-name">{playerName}</span>
      <span className="hud-level">Lv.{player.level}</span>

      {/* HP */}
      <span className="hud-hp-text">❤️{player.hp}/{player.maxHp}</span>
      <div className="hud-bar hp-bar">
        <div className="hud-bar-fill" style={{ width: `${hpPercent}%`, background: hpColor }} />
      </div>

      {/* EXP */}
      <span className="hud-exp-text">EXP</span>
      <div className="hud-bar exp-bar">
        <div className="hud-bar-fill exp-fill" style={{ width: `${expPercent}%` }} />
      </div>

      {/* 에너지 */}
      <span className="hud-energy-text">⚡{player.energy}</span>
      <div className="hud-bar energy-bar">
        <div className="hud-bar-fill energy-fill" style={{ width: `${energyPercent}%` }} />
      </div>

      {/* 마나 */}
      <span className="hud-mana-text">🔮{player.mana}</span>
      <div className="hud-bar mana-bar">
        <div className="hud-bar-fill mana-fill" style={{ width: `${manaPercent}%` }} />
      </div>

      {/* 골드 & 스탯 */}
      <span className="hud-gold">💰{gold}</span>
      <span className="hud-stats">⚔{atk} 🛡{def}</span>
    </div>
  );
}

export default HUD;
