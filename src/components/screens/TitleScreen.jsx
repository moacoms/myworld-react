import { useState, useEffect, useRef } from 'react';
import { useGameState, useGameActions } from '../../context/GameContext';
import { getSavedGames, deleteSave } from '../../utils/storage';
import { HAIR_COLORS, CLOTHES_COLORS, SHOES_COLORS, generatePlayerSprite } from '../../data';
import { drawPixelSpriteOnCanvas } from '../../hooks/useCanvas';
import './TitleScreen.css';

function TitleScreen() {
  const gameState = useGameState();
  const { createCharacter, loadGame } = useGameActions();

  const [saves, setSaves] = useState([]);
  const [charName, setCharName] = useState('');
  const [customColors, setCustomColors] = useState({
    hair: '#8B4513',
    clothes: '#4169E1',
    shoes: '#8B4513',
  });

  const boyCanvasRef = useRef(null);
  const girlCanvasRef = useRef(null);

  // 저장된 캐릭터 로드
  useEffect(() => {
    setSaves(getSavedGames());
  }, []);

  // 캐릭터 미리보기 그리기 (16x16 바람의나라 스타일 스프라이트)
  useEffect(() => {
    const drawPreview = (canvas, gender) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 64, 64);
      const sprite = generatePlayerSprite(gender, customColors.hair, customColors.clothes, customColors.shoes);
      const spriteSize = sprite.length || 16;
      const scale = 64 / spriteSize; // 64px 캔버스에 꽉 차게
      drawPixelSpriteOnCanvas(ctx, sprite, 0, 0, scale);
    };

    drawPreview(boyCanvasRef.current, 'boy');
    drawPreview(girlCanvasRef.current, 'girl');
  }, [customColors]);

  const handleColorSelect = (type, color) => {
    setCustomColors(prev => ({ ...prev, [type]: color }));
  };

  const handleCreateChar = (gender) => {
    if (!charName.trim()) {
      alert('이름을 입력해주세요!');
      return;
    }
    createCharacter(charName.trim(), gender, customColors);
  };

  const handleLoadGame = (save) => {
    loadGame(save);
  };

  const handleDeleteSave = (e, id) => {
    e.stopPropagation();
    if (window.confirm('정말 삭제할까요?')) {
      deleteSave(id);
      setSaves(getSavedGames());
    }
  };

  return (
    <div className="title-screen">
      <div className="title-icon">🏰</div>
      <h1 className="title-text">마을 모험 RPG</h1>
      <p className="title-subtitle">Village Adventure - MyWorld</p>

      {/* 저장된 캐릭터 목록 */}
      <div className="saved-chars">
        {saves.length === 0 ? (
          <p className="no-saves">저장된 캐릭터가 없습니다</p>
        ) : (
          <>
            <p className="saved-title">📂 저장된 캐릭터</p>
            <div className="saved-chars-container">
              {saves.map(save => (
                <SavedCharCard
                  key={save.id}
                  save={save}
                  onLoad={() => handleLoadGame(save)}
                  onDelete={(e) => handleDeleteSave(e, save.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* 새 캐릭터 만들기 */}
      <div className="new-char-section">
        <p className="new-char-title">🆕 새 캐릭터 만들기</p>

        <input
          type="text"
          className="char-name-input"
          placeholder="이름 입력"
          maxLength={8}
          value={charName}
          onChange={(e) => setCharName(e.target.value)}
        />

        {/* 색상 선택 */}
        <div className="custom-section">
          <label>머리색</label>
          <div className="color-picker">
            {HAIR_COLORS.map(color => (
              <button
                key={color}
                className={`color-btn ${customColors.hair === color ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => handleColorSelect('hair', color)}
              />
            ))}
          </div>
        </div>

        <div className="custom-section">
          <label>옷 색상</label>
          <div className="color-picker">
            {CLOTHES_COLORS.map(color => (
              <button
                key={color}
                className={`color-btn ${customColors.clothes === color ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => handleColorSelect('clothes', color)}
              />
            ))}
          </div>
        </div>

        <div className="custom-section">
          <label>신발 색상</label>
          <div className="color-picker">
            {SHOES_COLORS.map(color => (
              <button
                key={color}
                className={`color-btn ${customColors.shoes === color ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => handleColorSelect('shoes', color)}
              />
            ))}
          </div>
        </div>

        {/* 캐릭터 미리보기 및 선택 */}
        <div className="char-select">
          <button className="char-btn" onClick={() => handleCreateChar('boy')}>
            <canvas ref={boyCanvasRef} width={64} height={64} style={{ imageRendering: 'pixelated' }} />
            <span>소년</span>
          </button>
          <button className="char-btn" onClick={() => handleCreateChar('girl')}>
            <canvas ref={girlCanvasRef} width={64} height={64} style={{ imageRendering: 'pixelated' }} />
            <span>소녀</span>
          </button>
        </div>
      </div>

      <p className="controls-hint">방향키/WASD 이동 | Space 공격</p>
    </div>
  );
}

// 저장된 캐릭터 카드 컴포넌트
function SavedCharCard({ save, onLoad, onDelete }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      const colors = save.customColors || {};
      const sprite = generatePlayerSprite(
        save.gender,
        colors.hair || '#8B4513',
        colors.clothes || '#4169E1',
        colors.shoes || '#8B4513'
      );
      const spriteSize = sprite.length || 16;
      const scale = 48 / spriteSize; // 48px 캔버스에 꽉 차게
      drawPixelSpriteOnCanvas(ctx, sprite, 0, 0, scale);
    }
  }, [save]);

  return (
    <div className="saved-char-card" onClick={onLoad}>
      <button className="delete-char-btn" onClick={onDelete}>×</button>
      <canvas ref={canvasRef} width={48} height={48} style={{ imageRendering: 'pixelated' }} />
      <div className="char-name">{save.name}</div>
      <div className="char-info">Lv.{save.player.level} 💰{save.gold}G</div>
    </div>
  );
}

export default TitleScreen;
