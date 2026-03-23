// 멀티플레이어 WebSocket 서버
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import os from 'os';

const PORT = 3001;

// HTTP 서버 생성
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('MyWorld Multiplayer Server');
});

// WebSocket 서버 생성
const wss = new WebSocketServer({ server });

// 접속한 플레이어들
const players = new Map();
let playerIdCounter = 1;

// 브로드캐스트 함수 - 모든 클라이언트에게 메시지 전송
function broadcast(message, excludeId = null) {
  const data = JSON.stringify(message);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN && client.playerId !== excludeId) {
      client.send(data);
    }
  });
}

// 모든 플레이어 데이터 전송
function sendAllPlayers(ws) {
  const allPlayers = [];
  players.forEach((player, id) => {
    allPlayers.push({ id, ...player });
  });
  ws.send(JSON.stringify({ type: 'players', players: allPlayers }));
}

wss.on('connection', (ws, req) => {
  // 새 플레이어 ID 할당
  const playerId = playerIdCounter++;
  ws.playerId = playerId;

  console.log(`플레이어 ${playerId} 접속`);

  // 플레이어 초기화
  players.set(playerId, {
    name: `플레이어${playerId}`,
    screen: 'village',
    vilPos: { x: 7, y: 5 },
    fieldPos: { x: 10, y: 6 },
    currentZone: 0,
    gender: 'boy',
    customColors: { hair: '#8B4513', clothes: '#4169E1', shoes: '#8B4513' },
  });

  // 환영 메시지 + 자신의 ID 전송
  ws.send(JSON.stringify({
    type: 'welcome',
    playerId,
    message: `환영합니다! 플레이어 ${playerId}번`,
  }));

  // 기존 플레이어 정보 전송
  sendAllPlayers(ws);

  // 다른 플레이어들에게 새 플레이어 알림
  broadcast({
    type: 'player_joined',
    playerId,
    player: players.get(playerId),
  }, playerId);

  // 메시지 수신 처리
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());

      switch (message.type) {
        case 'update_position':
          // 위치 업데이트
          if (players.has(playerId)) {
            const player = players.get(playerId);
            if (message.screen) player.screen = message.screen;
            if (message.vilPos) player.vilPos = message.vilPos;
            if (message.fieldPos) player.fieldPos = message.fieldPos;
            if (message.currentZone !== undefined) player.currentZone = message.currentZone;

            // 다른 플레이어들에게 브로드캐스트
            broadcast({
              type: 'player_moved',
              playerId,
              screen: player.screen,
              vilPos: player.vilPos,
              fieldPos: player.fieldPos,
              currentZone: player.currentZone,
            }, playerId);
          }
          break;

        case 'update_profile':
          // 프로필 업데이트 (이름, 색상 등)
          if (players.has(playerId)) {
            const player = players.get(playerId);
            if (message.name) player.name = message.name;
            if (message.gender) player.gender = message.gender;
            if (message.customColors) player.customColors = message.customColors;

            broadcast({
              type: 'player_updated',
              playerId,
              name: player.name,
              gender: player.gender,
              customColors: player.customColors,
            }, playerId);
          }
          break;

        case 'chat':
          // 채팅 메시지
          broadcast({
            type: 'chat',
            playerId,
            name: players.get(playerId)?.name || `플레이어${playerId}`,
            message: message.message,
          });
          break;

        case 'ping':
          ws.send(JSON.stringify({ type: 'pong' }));
          break;
      }
    } catch (error) {
      console.error('메시지 처리 오류:', error);
    }
  });

  // 연결 종료 처리
  ws.on('close', () => {
    console.log(`플레이어 ${playerId} 퇴장`);
    players.delete(playerId);

    broadcast({
      type: 'player_left',
      playerId,
    });
  });

  ws.on('error', (error) => {
    console.error(`플레이어 ${playerId} 오류:`, error);
  });
});

// 서버 시작
server.listen(PORT, '0.0.0.0', () => {
  // 로컬 IP 주소 가져오기
  const interfaces = os.networkInterfaces();
  let localIp = 'localhost';

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        localIp = iface.address;
        break;
      }
    }
  }

  console.log('========================================');
  console.log('  MyWorld 멀티플레이어 서버');
  console.log('========================================');
  console.log(`  로컬: ws://localhost:${PORT}`);
  console.log(`  네트워크: ws://${localIp}:${PORT}`);
  console.log('');
  console.log('  같은 네트워크의 다른 기기에서');
  console.log(`  ws://${localIp}:${PORT} 로 접속하세요`);
  console.log('========================================');
});
