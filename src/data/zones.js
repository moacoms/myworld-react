// 필드 지역 데이터
export const FIELD_ZONES = [
  {
    id: 0,
    name: "초원",
    emoji: "🌳",
    bg: "#4a7c59",
    monsters: ["rabbit", "bird", "slime"],
    resources: ["wood", "herb", "apple"],
    minLv: 1,
    secretBoss: "shadowWolf",
    skyAccess: 0, // 하늘 접근 불필요
  },
  {
    id: 1,
    name: "숲속",
    emoji: "🌲",
    bg: "#2d5a3f",
    monsters: ["slime", "wolf", "bird"],
    resources: ["wood", "stone", "herb"],
    minLv: 3,
    secretBoss: "crystalSlime",
    skyAccess: 0,
  },
  {
    id: 2,
    name: "산길",
    emoji: "⛰️",
    bg: "#6b705c",
    monsters: ["wolf", "bear", "angryWolf"], // 선공격 몬스터 추가
    resources: ["stone", "herb", "gem"],
    minLv: 5,
    secretBoss: "phoenixBird",
    skyAccess: 0,
  },
  {
    id: 3,
    name: "용의 동굴",
    emoji: "🌋",
    bg: "#5c3a2e",
    monsters: ["bear", "dragon", "darkSlime"], // 선공격 몬스터 추가
    resources: ["gem", "stone"],
    minLv: 8,
    secretBoss: "phoenixBird",
    skyAccess: 0,
  },

  // [신규] 하늘 지역
  {
    id: 4,
    name: "하늘 초원",
    emoji: "☁️",
    bg: "#87CEEB",
    monsters: ["cloudSpirit", "bird"],
    resources: ["feather", "starFragment"],
    minLv: 5,
    secretBoss: "phoenixBird",
    skyAccess: 1, // 깃털 날개 필요
  },
  {
    id: 5,
    name: "하늘 도시",
    emoji: "🏰",
    bg: "#B0C4DE",
    monsters: ["cloudSpirit", "patrolGuard", "skyDragon"], // 순찰병 추가
    resources: ["gem", "starFragment", "dragonScale"],
    minLv: 10,
    secretBoss: "skyDragon",
    skyAccess: 2, // 천사 날개 필요
  },
];

export default FIELD_ZONES;
