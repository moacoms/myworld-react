import { useGameState, useGameActions } from '../../context/GameContext';
import { saveGame } from '../../utils/storage';
import './MenuButtons.css';

function MenuButtons({ onAttack, onGoHome }) {
  const gameState = useGameState();
  const { openModal } = useGameActions();

  const handleSave = () => {
    saveGame(gameState);
    alert('💾 저장 완료!');
  };

  if (gameState.screen === 'village') {
    return (
      <div className="menu-container">
        <div className="menu-row">
          <button className="menu-btn" onClick={() => openModal('inventory')}>🎒가방</button>
          <button className="menu-btn" onClick={() => openModal('equip')}>⚔️장비</button>
          <button className="menu-btn enhance" onClick={() => openModal('enhance')}>⚒️강화</button>
        </div>
        <div className="menu-row">
          <button className="menu-btn" onClick={() => openModal('status')}>📊상태</button>
          <button className="menu-btn" onClick={() => openModal('sell')}>💰판매</button>
          <button className="menu-btn" onClick={handleSave}>💾저장</button>
        </div>
      </div>
    );
  }

  if (gameState.screen === 'field') {
    return (
      <div className="menu-container">
        <div className="menu-row">
          <button className="menu-btn" onClick={() => openModal('inventory')}>🎒가방</button>
          <button className="menu-btn attack" onClick={onAttack}>⚔️공격</button>
        </div>
        <div className="menu-row">
          <button className="menu-btn home" onClick={onGoHome}>🏠마을</button>
          <button className="menu-btn" onClick={handleSave}>💾저장</button>
        </div>
      </div>
    );
  }

  if (gameState.screen === 'house') {
    return (
      <div className="menu-container">
        <div className="menu-row">
          <button className="menu-btn" onClick={() => openModal('inventory')}>🎒가방</button>
          <button className="menu-btn" onClick={() => openModal('storage')}>📦창고</button>
        </div>
        <div className="menu-row">
          <button className="menu-btn" onClick={handleSave}>💾저장</button>
        </div>
      </div>
    );
  }

  return null;
}

export default MenuButtons;
