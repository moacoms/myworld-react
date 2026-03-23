import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const MultiplayerContext = createContext(null);

// WebSocket 서버 주소
const getServerUrl = () => {
  const host = window.location.hostname;
  return `ws://${host}:3001`;
};

export function MultiplayerProvider({ children }) {
  const [enabled, setEnabled] = useState(false);
  const [connected, setConnected] = useState(false);
  const [playerId, setPlayerId] = useState(null);
  const [otherPlayers, setOtherPlayers] = useState({});
  const [chatMessages, setChatMessages] = useState([]);
  const [serverUrl, setServerUrl] = useState(getServerUrl());
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // 서버 연결
  const connect = useCallback((url = serverUrl) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      console.log('멀티플레이어 서버 연결 시도:', url);
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('멀티플레이어 서버 연결됨!');
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case 'welcome':
              setPlayerId(data.playerId);
              break;

            case 'players':
              const playersMap = {};
              data.players.forEach(p => {
                playersMap[p.id] = p;
              });
              setOtherPlayers(playersMap);
              break;

            case 'player_joined':
              setOtherPlayers(prev => ({
                ...prev,
                [data.playerId]: data.player,
              }));
              break;

            case 'player_moved':
              setOtherPlayers(prev => ({
                ...prev,
                [data.playerId]: {
                  ...prev[data.playerId],
                  screen: data.screen,
                  vilPos: data.vilPos,
                  fieldPos: data.fieldPos,
                  currentZone: data.currentZone,
                },
              }));
              break;

            case 'player_updated':
              setOtherPlayers(prev => ({
                ...prev,
                [data.playerId]: {
                  ...prev[data.playerId],
                  name: data.name,
                  gender: data.gender,
                  customColors: data.customColors,
                },
              }));
              break;

            case 'player_left':
              setOtherPlayers(prev => {
                const newPlayers = { ...prev };
                delete newPlayers[data.playerId];
                return newPlayers;
              });
              break;

            case 'chat':
              setChatMessages(prev => [...prev.slice(-50), {
                playerId: data.playerId,
                name: data.name,
                message: data.message,
                time: Date.now(),
              }]);
              break;
          }
        } catch (error) {
          console.error('메시지 파싱 오류:', error);
        }
      };

      ws.onclose = () => {
        console.log('서버 연결 종료');
        setConnected(false);
        wsRef.current = null;

        // 재연결 시도
        if (enabled) {
          reconnectTimeoutRef.current = setTimeout(() => {
            connect(url);
          }, 5000);
        }
      };

      ws.onerror = () => {
        console.log('WebSocket 연결 실패');
      };
    } catch (error) {
      console.error('연결 오류:', error);
    }
  }, [enabled, serverUrl]);

  // 연결 해제
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnected(false);
    setPlayerId(null);
    setOtherPlayers({});
  }, []);

  // 멀티플레이어 토글
  const toggleMultiplayer = useCallback(() => {
    if (enabled) {
      disconnect();
      setEnabled(false);
    } else {
      setEnabled(true);
    }
  }, [enabled, disconnect]);

  // 위치 업데이트 전송
  const updatePosition = useCallback((screen, vilPos, fieldPos, currentZone) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'update_position',
        screen,
        vilPos,
        fieldPos,
        currentZone,
      }));
    }
  }, []);

  // 프로필 업데이트 전송
  const updateProfile = useCallback((name, gender, customColors) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'update_profile',
        name,
        gender,
        customColors,
      }));
    }
  }, []);

  // 채팅 메시지 전송
  const sendChat = useCallback((message) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'chat',
        message,
      }));
    }
  }, []);

  // enabled가 true가 되면 연결
  useEffect(() => {
    if (enabled && !connected) {
      connect();
    }
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [enabled, connected, connect]);

  const value = {
    enabled,
    connected,
    playerId,
    otherPlayers,
    chatMessages,
    serverUrl,
    setServerUrl,
    toggleMultiplayer,
    updatePosition,
    updateProfile,
    sendChat,
  };

  return (
    <MultiplayerContext.Provider value={value}>
      {children}
    </MultiplayerContext.Provider>
  );
}

export function useMultiplayer() {
  const context = useContext(MultiplayerContext);
  if (!context) {
    throw new Error('useMultiplayer must be used within a MultiplayerProvider');
  }
  return context;
}
