// 몬스터 데이터베이스 (바람의나라 스타일)
export const MONSTERS = {
  // 일반 몬스터
  slime: { name: "슬라임", emoji: "🟢", hp: 15, atk: 2, exp: 10, behavior: "passive",
    drops: [{ id: "slimeGel", chance: 0.7 }, { id: "herb", chance: 0.3 }] },
  bird: { name: "참새", emoji: "🐦", hp: 10, atk: 1, exp: 5, behavior: "passive",
    drops: [{ id: "feather", chance: 0.8 }, { id: "apple", chance: 0.2 }] },
  rabbit: { name: "토끼", emoji: "🐰", hp: 8, atk: 1, exp: 5, behavior: "passive",
    drops: [{ id: "meat", chance: 0.5 }, { id: "herb", chance: 0.4 }] },
  wolf: { name: "늑대", emoji: "🐺", hp: 30, atk: 5, exp: 25, behavior: "passive",
    drops: [{ id: "wolfFang", chance: 0.6 }, { id: "leather", chance: 0.5 }, { id: "meat", chance: 0.4 }] },
  bear: { name: "곰", emoji: "🐻", hp: 50, atk: 8, exp: 40, behavior: "passive",
    drops: [{ id: "leather", chance: 0.7 }, { id: "meat", chance: 0.6 }, { id: "gem", chance: 0.1 }] },
  dragon: { name: "아기 드래곤", emoji: "🐉", hp: 80, atk: 12, exp: 80, behavior: "passive",
    drops: [{ id: "gem", chance: 0.8 }, { id: "dragonScale", chance: 0.3 }] },
  // 선공격 몬스터
  angryWolf: { name: "성난 늑대", emoji: "🐺", hp: 40, atk: 7, exp: 35, behavior: "aggressive", aggroRange: 3,
    drops: [{ id: "wolfFang", chance: 0.8 }, { id: "leather", chance: 0.6 }, { id: "meat", chance: 0.5 }] },
  darkSlime: { name: "어둠 슬라임", emoji: "⬛", hp: 25, atk: 4, exp: 20, behavior: "aggressive", aggroRange: 2,
    drops: [{ id: "slimeGel", chance: 0.9 }, { id: "gem", chance: 0.2 }] },
  patrolGuard: { name: "순찰병", emoji: "🛡️", hp: 45, atk: 6, exp: 30, behavior: "patrol", aggroRange: 2, patrolPath: [],
    drops: [{ id: "ironShield", chance: 0.1 }, { id: "meat", chance: 0.5 }] },
  // 보스/특수
  guardian: { name: "수호자", emoji: "👹", hp: 60, atk: 10, exp: 50, behavior: "passive",
    drops: [{ id: "gem", chance: 0.9 }, { id: "starFragment", chance: 0.5 }] },
  shadowWolf: { name: "그림자 늑대", emoji: "🐺", hp: 70, atk: 9, exp: 60, behavior: "aggressive", aggroRange: 4,
    drops: [{ id: "starFragment", chance: 0.8 }, { id: "wolfFang", chance: 1.0 }] },
  crystalSlime: { name: "크리스탈 슬라임", emoji: "💠", hp: 50, atk: 6, exp: 45, behavior: "passive",
    drops: [{ id: "gem", chance: 1.0 }, { id: "starFragment", chance: 0.6 }] },
  phoenixBird: { name: "불사조 새", emoji: "🦅", hp: 90, atk: 11, exp: 70, behavior: "aggressive", aggroRange: 3,
    drops: [{ id: "starFragment", chance: 0.9 }, { id: "feather", chance: 1.0 }, { id: "dragonScale", chance: 0.3 }] },
  cloudSpirit: { name: "구름 정령", emoji: "☁️", hp: 35, atk: 5, exp: 30, behavior: "passive",
    drops: [{ id: "feather", chance: 0.9 }, { id: "starFragment", chance: 0.3 }] },
  skyDragon: { name: "하늘 드래곤", emoji: "🐲", hp: 120, atk: 15, exp: 100, behavior: "aggressive", aggroRange: 4,
    drops: [{ id: "dragonScale", chance: 0.7 }, { id: "dragonWings", chance: 0.1 }, { id: "starFragment", chance: 0.8 }] },
};

// 바람의나라 스타일 몬스터 스프라이트 (16x16)
const _ = 0; // 투명
const O = '#1a1a1a'; // 외곽선

export const MONSTER_SPRITES = {
  // 슬라임 (16x16) - 귀여운 젤리 느낌
  slime: [
    [_, _, _, _, _, _, O, O, O, O, _, _, _, _, _, _],
    [_, _, _, _, O, O, '#5ac54f', '#6ad65f', '#6ad65f', '#5ac54f', O, O, _, _, _, _],
    [_, _, _, O, '#5ac54f', '#7ce86c', '#8ef87c', '#9eff8c', '#9eff8c', '#8ef87c', '#7ce86c', '#5ac54f', O, _, _, _],
    [_, _, O, '#4ab43f', '#6ad65f', '#8ef87c', '#aeffae', '#beffbe', '#beffbe', '#aeffae', '#8ef87c', '#6ad65f', '#4ab43f', O, _, _],
    [_, O, '#4ab43f', '#5ac54f', '#8ef87c', '#aeffae', '#ceffce', '#deffde', '#deffde', '#ceffce', '#aeffae', '#8ef87c', '#5ac54f', '#4ab43f', O, _],
    [_, O, '#4ab43f', '#6ad65f', '#fff', '#fff', '#aeffae', '#beffbe', '#beffbe', '#aeffae', '#fff', '#fff', '#6ad65f', '#4ab43f', O, _],
    [O, '#3aa32f', '#5ac54f', '#6ad65f', O, '#fff', '#aeffae', '#beffbe', '#beffbe', '#aeffae', '#fff', O, '#6ad65f', '#5ac54f', '#3aa32f', O],
    [O, '#3aa32f', '#5ac54f', '#7ce86c', O, O, '#9eff8c', '#aeffae', '#aeffae', '#9eff8c', O, O, '#7ce86c', '#5ac54f', '#3aa32f', O],
    [O, '#3aa32f', '#5ac54f', '#7ce86c', '#8ef87c', '#9eff8c', '#9eff8c', '#aeffae', '#aeffae', '#9eff8c', '#9eff8c', '#8ef87c', '#7ce86c', '#5ac54f', '#3aa32f', O],
    [O, '#3aa32f', '#4ab43f', '#6ad65f', '#7ce86c', '#8ef87c', '#8ef87c', '#9eff8c', '#9eff8c', '#8ef87c', '#8ef87c', '#7ce86c', '#6ad65f', '#4ab43f', '#3aa32f', O],
    [_, O, '#3aa32f', '#5ac54f', '#6ad65f', '#7ce86c', '#7ce86c', '#8ef87c', '#8ef87c', '#7ce86c', '#7ce86c', '#6ad65f', '#5ac54f', '#3aa32f', O, _],
    [_, O, '#2a921f', '#4ab43f', '#5ac54f', '#6ad65f', '#6ad65f', '#7ce86c', '#7ce86c', '#6ad65f', '#6ad65f', '#5ac54f', '#4ab43f', '#2a921f', O, _],
    [_, _, O, '#2a921f', '#3aa32f', '#4ab43f', '#5ac54f', '#5ac54f', '#5ac54f', '#5ac54f', '#4ab43f', '#3aa32f', '#2a921f', O, _, _],
    [_, _, _, O, '#2a921f', '#3aa32f', '#3aa32f', '#4ab43f', '#4ab43f', '#3aa32f', '#3aa32f', '#2a921f', O, _, _, _],
    [_, _, _, _, O, O, '#2a921f', '#2a921f', '#2a921f', '#2a921f', O, O, _, _, _, _],
    [_, _, _, _, _, _, O, O, O, O, _, _, _, _, _, _],
  ],

  // 참새 (16x16)
  bird: [
    [_, _, _, _, _, _, _, _, O, O, _, _, _, _, _, _],
    [_, _, _, _, _, _, _, O, '#8b6914', '#a08020', O, _, _, _, _, _],
    [_, _, _, _, _, _, O, '#a08020', '#c9a227', '#a08020', O, _, _, _, _, _],
    [_, _, _, _, _, O, '#8b6914', '#c9a227', '#d4b030', '#c9a227', '#8b6914', O, _, _, _, _],
    [_, _, _, _, O, '#8b6914', '#c9a227', '#d4b030', '#e8c040', '#d4b030', '#c9a227', O, _, _, _, _],
    [_, _, _, O, '#6b4904', '#a08020', '#c9a227', '#d4b030', '#d4b030', '#c9a227', '#a08020', O, _, _, _, _],
    [_, _, O, '#6b4904', '#8b6914', '#c9a227', O, '#e8c040', '#e8c040', O, '#c9a227', '#8b6914', O, _, _, _],
    [_, O, '#ff8c00', '#ffa500', O, '#a08020', O, '#fff', O, O, '#a08020', O, O, _, _, _],
    [O, '#ff6600', '#ff8c00', '#ffa500', O, '#8b6914', '#a08020', '#c9a227', '#c9a227', '#a08020', '#8b6914', O, '#a08020', O, _, _],
    [_, O, '#ff8c00', O, _, O, '#8b6914', '#a08020', '#a08020', '#8b6914', O, '#c9a227', '#d4b030', '#c9a227', O, _],
    [_, _, O, _, _, _, O, O, '#8b6914', O, O, '#a08020', '#c9a227', '#a08020', O, _],
    [_, _, _, _, _, _, _, O, '#6b4904', O, _, O, '#8b6914', O, _, _],
    [_, _, _, _, _, _, _, O, '#6b4904', O, _, _, O, O, _, _],
    [_, _, _, _, _, _, O, '#ff8c00', O, O, '#ff8c00', O, _, _, _, _],
    [_, _, _, _, _, _, O, '#ff6600', O, O, '#ff6600', O, _, _, _, _],
    [_, _, _, _, _, _, _, O, O, _, O, O, _, _, _, _],
  ],

  // 토끼 (16x16)
  rabbit: [
    [_, _, _, O, O, _, _, _, _, _, _, O, O, _, _, _],
    [_, _, O, '#fff', '#ffd0d0', O, _, _, _, _, O, '#ffd0d0', '#fff', O, _, _],
    [_, _, O, '#fff', '#ffd0d0', O, _, _, _, _, O, '#ffd0d0', '#fff', O, _, _],
    [_, _, O, '#fff', '#fff', O, _, _, _, _, O, '#fff', '#fff', O, _, _],
    [_, _, _, O, '#fff', '#fff', O, O, O, O, '#fff', '#fff', O, _, _, _],
    [_, _, O, '#f0f0f0', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#f0f0f0', O, _, _],
    [_, O, '#e8e8e8', '#f0f0f0', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#f0f0f0', '#e8e8e8', O, _],
    [O, '#e0e0e0', '#f0f0f0', '#fff', O, '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', O, '#fff', '#f0f0f0', '#e0e0e0', O],
    [O, '#e0e0e0', '#f0f0f0', '#fff', O, O, '#fff', '#ffd0d0', '#ffd0d0', '#fff', O, O, '#fff', '#f0f0f0', '#e0e0e0', O],
    [O, '#e0e0e0', '#e8e8e8', '#f0f0f0', '#fff', '#fff', '#fff', '#ffa0a0', '#ffa0a0', '#fff', '#fff', '#fff', '#f0f0f0', '#e8e8e8', '#e0e0e0', O],
    [_, O, '#e0e0e0', '#e8e8e8', '#f0f0f0', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#f0f0f0', '#e8e8e8', '#e0e0e0', O, _],
    [_, _, O, '#e0e0e0', '#e8e8e8', '#f0f0f0', '#fff', '#fff', '#fff', '#fff', '#f0f0f0', '#e8e8e8', '#e0e0e0', O, _, _],
    [_, _, _, O, '#d0d0d0', '#e8e8e8', '#f0f0f0', '#f0f0f0', '#f0f0f0', '#f0f0f0', '#e8e8e8', '#d0d0d0', O, _, _, _],
    [_, _, _, _, O, O, '#ffa0a0', O, O, '#ffa0a0', O, O, _, _, _, _],
    [_, _, _, _, _, O, '#ff8080', O, O, '#ff8080', O, _, _, _, _, _],
    [_, _, _, _, _, _, O, O, _, O, O, _, _, _, _, _],
  ],

  // 늑대 (16x16)
  wolf: [
    [_, _, O, O, _, _, _, _, _, _, _, _, O, O, _, _],
    [_, O, '#808080', '#a0a0a0', O, _, _, _, _, _, _, O, '#a0a0a0', '#808080', O, _],
    [_, O, '#a0a0a0', '#c0c0c0', '#a0a0a0', O, O, O, O, O, O, '#a0a0a0', '#c0c0c0', '#a0a0a0', O, _],
    [O, '#707070', '#a0a0a0', '#c0c0c0', '#d0d0d0', '#c0c0c0', '#c0c0c0', '#c0c0c0', '#c0c0c0', '#c0c0c0', '#c0c0c0', '#d0d0d0', '#c0c0c0', '#a0a0a0', '#707070', O],
    [O, '#707070', '#909090', '#c0c0c0', '#d0d0d0', '#e0e0e0', '#d0d0d0', '#d0d0d0', '#d0d0d0', '#d0d0d0', '#e0e0e0', '#d0d0d0', '#c0c0c0', '#909090', '#707070', O],
    [O, '#606060', '#909090', '#b0b0b0', O, '#fff', '#c0c0c0', '#d0d0d0', '#d0d0d0', '#c0c0c0', '#fff', O, '#b0b0b0', '#909090', '#606060', O],
    [_, O, '#707070', '#a0a0a0', O, O, '#b0b0b0', '#c0c0c0', '#c0c0c0', '#b0b0b0', O, O, '#a0a0a0', '#707070', O, _],
    [_, O, '#606060', '#909090', '#a0a0a0', '#b0b0b0', '#b0b0b0', '#c0c0c0', '#c0c0c0', '#b0b0b0', '#b0b0b0', '#a0a0a0', '#909090', '#606060', O, _],
    [_, _, O, '#606060', '#808080', '#a0a0a0', '#a0a0a0', '#303030', '#303030', '#a0a0a0', '#a0a0a0', '#808080', '#606060', O, _, _],
    [_, _, O, '#505050', '#707070', '#909090', '#808080', O, O, '#808080', '#909090', '#707070', '#505050', O, _, _],
    [_, O, '#505050', '#606060', '#808080', '#909090', O, _, _, O, '#909090', '#808080', '#606060', '#505050', O, _],
    [_, O, '#404040', '#606060', O, '#707070', O, _, _, O, '#707070', O, '#606060', '#404040', O, _],
    [O, '#404040', '#505050', O, _, O, '#606060', O, O, '#606060', O, _, O, '#505050', '#404040', O],
    [O, '#303030', O, _, _, O, '#505050', O, O, '#505050', O, _, _, O, '#303030', O],
    [_, O, O, _, _, _, O, O, O, O, _, _, _, O, O, _],
    [_, _, _, _, _, _, _, O, O, _, _, _, _, _, _, _],
  ],

  // 곰 (16x16)
  bear: [
    [_, _, O, O, O, _, _, _, _, _, _, O, O, O, _, _],
    [_, O, '#8b5a2b', '#a0703b', '#8b5a2b', O, _, _, _, _, O, '#8b5a2b', '#a0703b', '#8b5a2b', O, _],
    [_, O, '#a0703b', '#b8864b', '#a0703b', O, O, O, O, O, O, '#a0703b', '#b8864b', '#a0703b', O, _],
    [O, '#7b4a1b', '#a0703b', '#b8864b', '#c8965b', '#b8864b', '#b8864b', '#b8864b', '#b8864b', '#b8864b', '#b8864b', '#c8965b', '#b8864b', '#a0703b', '#7b4a1b', O],
    [O, '#7b4a1b', '#a0703b', '#c8965b', '#d8a66b', '#e8b67b', '#d8a66b', '#d8a66b', '#d8a66b', '#d8a66b', '#e8b67b', '#d8a66b', '#c8965b', '#a0703b', '#7b4a1b', O],
    [O, '#6b3a0b', '#8b5a2b', '#b8864b', O, '#fff', '#c8965b', '#d8a66b', '#d8a66b', '#c8965b', '#fff', O, '#b8864b', '#8b5a2b', '#6b3a0b', O],
    [O, '#6b3a0b', '#8b5a2b', '#a0703b', O, O, '#b8864b', '#c8965b', '#c8965b', '#b8864b', O, O, '#a0703b', '#8b5a2b', '#6b3a0b', O],
    [_, O, '#7b4a1b', '#a0703b', '#b8864b', '#c8965b', '#c8965b', '#c8965b', '#c8965b', '#c8965b', '#c8965b', '#b8864b', '#a0703b', '#7b4a1b', O, _],
    [_, O, '#6b3a0b', '#8b5a2b', '#a0703b', '#b8864b', '#a0703b', '#303030', '#303030', '#a0703b', '#b8864b', '#a0703b', '#8b5a2b', '#6b3a0b', O, _],
    [_, _, O, '#7b4a1b', '#8b5a2b', '#a0703b', '#8b5a2b', O, O, '#8b5a2b', '#a0703b', '#8b5a2b', '#7b4a1b', O, _, _],
    [_, O, '#6b3a0b', '#7b4a1b', '#8b5a2b', '#a0703b', O, _, _, O, '#a0703b', '#8b5a2b', '#7b4a1b', '#6b3a0b', O, _],
    [O, '#5b2a00', '#6b3a0b', '#7b4a1b', O, '#8b5a2b', O, _, _, O, '#8b5a2b', O, '#7b4a1b', '#6b3a0b', '#5b2a00', O],
    [O, '#4b1a00', '#5b2a00', O, _, O, '#6b3a0b', O, O, '#6b3a0b', O, _, O, '#5b2a00', '#4b1a00', O],
    [_, O, O, _, _, O, '#5b2a00', O, O, '#5b2a00', O, _, _, O, O, _],
    [_, _, _, _, _, _, O, O, O, O, _, _, _, _, _, _],
    [_, _, _, _, _, _, _, O, O, _, _, _, _, _, _, _],
  ],

  // 드래곤 (16x16)
  dragon: [
    [_, O, O, _, _, _, _, _, _, _, _, _, _, O, O, _],
    [O, '#6a0dad', '#9932cc', O, _, _, _, _, _, _, _, _, O, '#9932cc', '#6a0dad', O],
    [O, '#9932cc', '#ba55d3', '#9932cc', O, O, O, O, O, O, O, O, '#9932cc', '#ba55d3', '#9932cc', O],
    [_, O, '#9932cc', '#ba55d3', '#da70d6', '#da70d6', '#ba55d3', '#ba55d3', '#ba55d3', '#ba55d3', '#da70d6', '#da70d6', '#ba55d3', '#9932cc', O, _],
    [_, O, '#8b008b', '#ba55d3', '#da70d6', '#ee82ee', '#ee82ee', '#da70d6', '#da70d6', '#ee82ee', '#ee82ee', '#da70d6', '#ba55d3', '#8b008b', O, _],
    [_, O, '#8b008b', '#9932cc', O, '#ffd700', '#da70d6', '#ee82ee', '#ee82ee', '#da70d6', '#ffd700', O, '#9932cc', '#8b008b', O, _],
    [O, '#ff4500', O, '#8b008b', O, O, '#ba55d3', '#da70d6', '#da70d6', '#ba55d3', O, O, '#8b008b', O, '#ff4500', O],
    [O, '#ff6347', '#ff4500', O, '#8b008b', '#9932cc', '#ba55d3', '#da70d6', '#da70d6', '#ba55d3', '#9932cc', '#8b008b', O, '#ff4500', '#ff6347', O],
    [_, O, '#ff4500', O, '#6a0dad', '#8b008b', '#9932cc', '#ba55d3', '#ba55d3', '#9932cc', '#8b008b', '#6a0dad', O, '#ff4500', O, _],
    [_, _, O, _, O, '#6a0dad', '#8b008b', '#9932cc', '#9932cc', '#8b008b', '#6a0dad', O, _, O, _, _],
    [_, _, _, _, _, O, '#6a0dad', '#8b008b', '#8b008b', '#6a0dad', O, _, _, _, _, _],
    [_, _, _, _, O, '#4b0082', O, '#6a0dad', '#6a0dad', O, '#4b0082', O, _, _, _, _],
    [_, _, _, O, '#4b0082', '#6a0dad', O, O, O, O, '#6a0dad', '#4b0082', O, _, _, _],
    [_, _, O, '#380066', '#4b0082', O, _, _, _, _, O, '#4b0082', '#380066', O, _, _],
    [_, _, O, '#2a004d', O, _, _, _, _, _, _, O, '#2a004d', O, _, _],
    [_, _, _, O, O, _, _, _, _, _, _, O, O, _, _, _],
  ],

  // 수호자 (16x16)
  guardian: [
    [_, _, _, O, O, O, O, O, O, O, O, O, O, _, _, _],
    [_, _, O, '#8b0000', '#b22222', '#dc143c', '#ff4500', '#ff4500', '#ff4500', '#ff4500', '#dc143c', '#b22222', '#8b0000', O, _, _],
    [_, O, '#8b0000', '#b22222', '#dc143c', '#ff6347', '#ff7f50', '#ffa07a', '#ffa07a', '#ff7f50', '#ff6347', '#dc143c', '#b22222', '#8b0000', O, _],
    [O, '#660000', '#8b0000', '#dc143c', '#ff4500', '#ff7f50', '#ffa07a', '#ffb6a0', '#ffb6a0', '#ffa07a', '#ff7f50', '#ff4500', '#dc143c', '#8b0000', '#660000', O],
    [O, '#660000', '#8b0000', '#b22222', '#ffd700', '#ffec8b', '#dc143c', '#ff4500', '#ff4500', '#dc143c', '#ffec8b', '#ffd700', '#b22222', '#8b0000', '#660000', O],
    [O, '#4d0000', '#660000', '#8b0000', '#ffd700', '#fff', '#b22222', '#dc143c', '#dc143c', '#b22222', '#fff', '#ffd700', '#8b0000', '#660000', '#4d0000', O],
    [_, O, '#4d0000', '#660000', '#8b0000', '#ffd700', '#8b0000', '#b22222', '#b22222', '#8b0000', '#ffd700', '#8b0000', '#660000', '#4d0000', O, _],
    [_, O, '#4d0000', '#660000', '#8b0000', '#b22222', '#b22222', '#dc143c', '#dc143c', '#b22222', '#b22222', '#8b0000', '#660000', '#4d0000', O, _],
    [_, _, O, '#4d0000', '#660000', '#8b0000', '#8b0000', '#303030', '#303030', '#8b0000', '#8b0000', '#660000', '#4d0000', O, _, _],
    [_, _, O, '#330000', '#4d0000', '#660000', '#660000', O, O, '#660000', '#660000', '#4d0000', '#330000', O, _, _],
    [_, O, '#330000', '#4d0000', '#660000', '#8b0000', O, _, _, O, '#8b0000', '#660000', '#4d0000', '#330000', O, _],
    [O, '#1a0000', '#330000', '#4d0000', O, '#660000', O, _, _, O, '#660000', O, '#4d0000', '#330000', '#1a0000', O],
    [O, '#1a0000', '#330000', O, _, O, '#4d0000', O, O, '#4d0000', O, _, O, '#330000', '#1a0000', O],
    [_, O, O, _, _, O, '#330000', O, O, '#330000', O, _, _, O, O, _],
    [_, _, _, _, _, _, O, O, O, O, _, _, _, _, _, _],
    [_, _, _, _, _, _, _, O, O, _, _, _, _, _, _, _],
  ],

  // 어둠 슬라임
  darkSlime: [
    [_, _, _, _, _, _, O, O, O, O, _, _, _, _, _, _],
    [_, _, _, _, O, O, '#2a2a2a', '#3a3a3a', '#3a3a3a', '#2a2a2a', O, O, _, _, _, _],
    [_, _, _, O, '#2a2a2a', '#4a4a4a', '#5a5a5a', '#6a6a6a', '#6a6a6a', '#5a5a5a', '#4a4a4a', '#2a2a2a', O, _, _, _],
    [_, _, O, '#1a1a1a', '#3a3a3a', '#5a5a5a', '#7a7a7a', '#8a8a8a', '#8a8a8a', '#7a7a7a', '#5a5a5a', '#3a3a3a', '#1a1a1a', O, _, _],
    [_, O, '#1a1a1a', '#2a2a2a', '#5a5a5a', '#7a7a7a', '#9a9a9a', '#aaaaaa', '#aaaaaa', '#9a9a9a', '#7a7a7a', '#5a5a5a', '#2a2a2a', '#1a1a1a', O, _],
    [_, O, '#1a1a1a', '#3a3a3a', '#ffd700', '#ffec8b', '#7a7a7a', '#8a8a8a', '#8a8a8a', '#7a7a7a', '#ffec8b', '#ffd700', '#3a3a3a', '#1a1a1a', O, _],
    [O, '#0a0a0a', '#2a2a2a', '#3a3a3a', O, '#ffd700', '#7a7a7a', '#8a8a8a', '#8a8a8a', '#7a7a7a', '#ffd700', O, '#3a3a3a', '#2a2a2a', '#0a0a0a', O],
    [O, '#0a0a0a', '#2a2a2a', '#4a4a4a', O, O, '#6a6a6a', '#7a7a7a', '#7a7a7a', '#6a6a6a', O, O, '#4a4a4a', '#2a2a2a', '#0a0a0a', O],
    [O, '#0a0a0a', '#2a2a2a', '#4a4a4a', '#5a5a5a', '#6a6a6a', '#6a6a6a', '#7a7a7a', '#7a7a7a', '#6a6a6a', '#6a6a6a', '#5a5a5a', '#4a4a4a', '#2a2a2a', '#0a0a0a', O],
    [O, '#0a0a0a', '#1a1a1a', '#3a3a3a', '#4a4a4a', '#5a5a5a', '#5a5a5a', '#6a6a6a', '#6a6a6a', '#5a5a5a', '#5a5a5a', '#4a4a4a', '#3a3a3a', '#1a1a1a', '#0a0a0a', O],
    [_, O, '#0a0a0a', '#2a2a2a', '#3a3a3a', '#4a4a4a', '#4a4a4a', '#5a5a5a', '#5a5a5a', '#4a4a4a', '#4a4a4a', '#3a3a3a', '#2a2a2a', '#0a0a0a', O, _],
    [_, O, '#000', '#1a1a1a', '#2a2a2a', '#3a3a3a', '#3a3a3a', '#4a4a4a', '#4a4a4a', '#3a3a3a', '#3a3a3a', '#2a2a2a', '#1a1a1a', '#000', O, _],
    [_, _, O, '#000', '#0a0a0a', '#1a1a1a', '#2a2a2a', '#2a2a2a', '#2a2a2a', '#2a2a2a', '#1a1a1a', '#0a0a0a', '#000', O, _, _],
    [_, _, _, O, '#000', '#0a0a0a', '#0a0a0a', '#1a1a1a', '#1a1a1a', '#0a0a0a', '#0a0a0a', '#000', O, _, _, _],
    [_, _, _, _, O, O, '#000', '#000', '#000', '#000', O, O, _, _, _, _],
    [_, _, _, _, _, _, O, O, O, O, _, _, _, _, _, _],
  ],

  // 성난 늑대, 그림자 늑대, 크리스탈 슬라임 등은 기본 스프라이트 재사용
  angryWolf: null, // wolf 스프라이트 + 빨간 눈
  shadowWolf: null, // wolf 스프라이트 + 보라색 톤
  crystalSlime: null, // slime 스프라이트 + 크리스탈 톤
  phoenixBird: null, // bird 스프라이트 + 불꽃색
  patrolGuard: null, // 기본 가드 스프라이트
  cloudSpirit: null, // 흰색 슬라임
  skyDragon: null, // dragon 스프라이트 + 하늘색
};

// null인 스프라이트들은 기존 것 재사용
MONSTER_SPRITES.angryWolf = MONSTER_SPRITES.wolf;
MONSTER_SPRITES.shadowWolf = MONSTER_SPRITES.wolf;
MONSTER_SPRITES.crystalSlime = MONSTER_SPRITES.slime;
MONSTER_SPRITES.phoenixBird = MONSTER_SPRITES.bird;
MONSTER_SPRITES.patrolGuard = MONSTER_SPRITES.guardian;
MONSTER_SPRITES.cloudSpirit = MONSTER_SPRITES.slime;
MONSTER_SPRITES.skyDragon = MONSTER_SPRITES.dragon;

export default MONSTERS;
