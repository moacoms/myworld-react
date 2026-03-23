import { useCallback, useEffect, useRef } from 'react';
import { GameProvider, useGameState, useGameActions } from './context/GameContext';
import { MultiplayerProvider, useMultiplayer } from './context/MultiplayerContext';
import { TitleScreen, VillageScreen, FieldScreen, HouseScreen, CombatScreen } from './components/screens';
import { HUD, DPad, MenuButtons, Modal } from './components/ui';
import ErrorBoundary from './components/ErrorBoundary';
import { FIELD_ZONES } from './data';
import { saveGame } from './utils/storage';
import './App.css';

function GameContent() {
  const gameState = useGameState();
  const { setScreen, setPosition } = useGameActions();
  const { enabled, connected, toggleMultiplayer, updatePosition, otherPlayers, playerId } = useMultiplayer();
  const prevScreenRef = useRef(gameState.screen);

  // 멀티플레이어 위치 동기화
  useEffect(() => {
    if (connected) {
      updatePosition(
        gameState.screen,
        gameState.vilPos,
        gameState.fieldPos,
        gameState.currentZone
      );
    }
  }, [connected, gameState.screen, gameState.vilPos, gameState.fieldPos, gameState.currentZone, updatePosition]);

  // 자동 저장: 마을/집 도착 시
  useEffect(() => {
    const prevScreen = prevScreenRef.current;
    prevScreenRef.current = gameState.screen;

    // 필드에서 마을 또는 집으로 돌아올 때 자동 저장
    if (prevScreen === 'field' && (gameState.screen === 'village' || gameState.screen === 'house')) {
      if (gameState.player) {
        saveGame(gameState);
      }
    }
  }, [gameState.screen, gameState]);

  // 필드에서 마을로 돌아가기
  const handleGoHome = useCallback(() => {
    setScreen('village');
  }, [setScreen]);

  // 현재 화면 렌더링
  const renderScreen = () => {
    switch (gameState.screen) {
      case 'title':
        return <TitleScreen />;
      case 'village':
        return <VillageScreen />;
      case 'field':
        return <FieldScreen />;
      case 'house':
        return <HouseScreen />;
      case 'combat':
        return <CombatScreen />;
      default:
        return <TitleScreen />;
    }
  };

  // 이동 핸들러 (DPad용)
  const handleMove = useCallback((dx, dy) => {
    // 화면별 이동은 각 Screen 컴포넌트에서 처리
    // DPad는 커스텀 이벤트 발생
    const event = new CustomEvent('dpad-move', { detail: { dx, dy } });
    window.dispatchEvent(event);
  }, []);

  // 공격 핸들러
  const handleAttack = useCallback(() => {
    const event = new CustomEvent('dpad-attack');
    window.dispatchEvent(event);
  }, []);

  const showControls = gameState.screen !== 'title' && gameState.screen !== 'combat';
  const showHUD = gameState.screen !== 'title';

  return (
    <div className="game-app">
      {/* HUD */}
      {showHUD && <HUD />}

      {/* Zone Info */}
      {gameState.screen === 'field' && (
        <div className="zone-info">
          {FIELD_ZONES[gameState.currentZone]?.emoji} {FIELD_ZONES[gameState.currentZone]?.name}
        </div>
      )}

      {/* House Title */}
      {gameState.screen === 'house' && (
        <div className="zone-info">🏠 내 집</div>
      )}

      {/* Title Screen (별도 렌더링) */}
      {gameState.screen === 'title' && <TitleScreen />}

      {/* Combat Screen (별도 렌더링) */}
      {gameState.screen === 'combat' && <CombatScreen />}

      {/* Game Container (타이틀, 전투 제외) */}
      {gameState.screen !== 'title' && gameState.screen !== 'combat' && (
        <div className="game-container">
          {renderScreen()}
        </div>
      )}

      {/* Controls */}
      {showControls && (
        <div className="controls">
          <div className="dpad-container">
            <DPad onMove={handleMove} />
          </div>
          <div className="control-spacer" />
          <MenuButtons onAttack={handleAttack} onGoHome={handleGoHome} />
        </div>
      )}

      {/* Modal */}
      <Modal />

      {/* Notification */}
      {gameState._notification && (
        <div className="notification">{gameState._notification}</div>
      )}

      {/* 멀티플레이어 상태 표시 */}
      {gameState.screen !== 'title' && (
        <div className="multiplayer-status">
          <button
            className={`mp-toggle ${connected ? 'connected' : ''}`}
            onClick={toggleMultiplayer}
          >
            {connected ? `🌐 온라인 (${Object.keys(otherPlayers).length + 1}명)` : '🔌 오프라인'}
          </button>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <MultiplayerProvider>
          <GameContent />
        </MultiplayerProvider>
      </GameProvider>
    </ErrorBoundary>
  );
}

export default App;
