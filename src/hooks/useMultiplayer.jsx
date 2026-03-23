import { useState, useEffect, useCallback, useRef } from 'react';

// WebSocket 서버 주소 (같은 네트워크에서 접속)
const DEFAULT_SERVER = `ws://${window.location.hostname}:3001`;

export function useMultiplayer(enabled = true) {
  const [connected, setConnected] = useState(false);
  const [playerId, setPlayerId] = useState(null);
  const [otherPlayers, setOtherPlayers] = useState({});
  const [chatMessages, setChatMessages] = useState([]);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // 서버 연결
  const connect = useCallback((serverUrl = DEFAULT_SERVER) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(serverUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('멀티플레이어 서버 연결됨');
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case 'welcome':
              setPlayerId(data.playerId);
              console.log(data.message);
              break;

            case 'players':
              // 기존 플레이어들 로드
              const playersMap = {};
              data.players.forEach(p => {
                if (p.id !== playerId) {
                  playersMap[p.id] = p;
                }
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

        // 5초 후 재연결 시도
        if (enabled) {
          reconnectTimeoutRef.current = setTimeout(() => {
            connect(serverUrl);
          }, 5000);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket 오류:', error);
      };
    } catch (error) {
      console.error('연결 오류:', error);
    }
  }, [enabled, playerId]);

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
  }, []);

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

  // 자동 연결/해제
  useEffect(() => {
    if (enabled) {
      connect();
    }
    return () => disconnect();
  }, [enabled, connect, disconnect]);

  return {
    connected,
    playerId,
    otherPlayers,
    chatMessages,
    connect,
    disconnect,
    updatePosition,
    updateProfile,
    sendChat,
  };
}
