// 맵 데이터

// 마을 맵 (30x18) - 더 넓은 맵
// T: 나무(벽), H: 집, S: 상점, C: 제작대, W: 우물, F: 꽃, G: 풀, E/D: 출구, P: 플레이어 시작
export const VILLAGE_MAP = [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TG..F.......F..........F...G.T",
  "T............................T",
  "T............................T",
  "T......H..........S..........T",
  "T............................T",
  "T............................T",
  "T............................T",
  "T..........P.................T",
  "T............................T",
  "T............................T",
  "T......C..........W..........T",
  "T............................T",
  "T............................T",
  "T..F....................F....T",
  "T............................T",
  "TG........................G..T",
  "TTTTTTTTTTTTTEDTTTTTTTTTTTTTT",
];

// [신규] 집 내부 맵 (12x10) - 더 넓은 집
// W: 벽, 🛏️: 침대(에너지/마나 회복), 📦: 창고, 🚪: 출구
export const HOUSE_MAP = [
  "WWWWWWWWWWWW",
  "W..........W",
  "W..B.......W",  // B: 침대
  "W..........W",
  "W..........W",
  "W......S...W",  // S: 창고
  "W..........W",
  "W..........W",
  "W..........W",
  "WWWWWDWWWWWW",  // D: 출구
];

// 맵 타일 정보
export const TILE_INFO = {
  T: { name: "나무", emoji: "🌳", walkable: false },
  W: { name: "벽", emoji: "", walkable: false },
  H: { name: "집", emoji: "🏠", walkable: true, action: "enterHouse" },
  S: { name: "상점", emoji: "🏪", walkable: true, action: "openShop" },
  C: { name: "제작대", emoji: "🔨", walkable: true, action: "openCraft" },
  ".": { name: "땅", emoji: "", walkable: true },
  F: { name: "꽃", emoji: "🌾", walkable: true },
  G: { name: "풀", emoji: "🌸", walkable: true },
  E: { name: "출구", emoji: "🚪", walkable: true, action: "exitVillage" },
  D: { name: "출구", emoji: "🚪", walkable: true, action: "exitVillage" },
  P: { name: "시작점", emoji: "", walkable: true },
  B: { name: "침대", emoji: "🛏️", walkable: true, action: "rest" },
  // 창고용 S는 집 안에서만 사용
};

// 맵 설정 - 더 큰 맵 (리니지 스타일)
export const MAP_CONFIG = {
  TILE_SIZE: 32,        // 타일 크기 (더 많은 타일을 볼 수 있게 조정)
  VILLAGE_COLS: 30,     // 마을 가로 (20 → 30)
  VILLAGE_ROWS: 18,     // 마을 세로 (12 → 18)
  HOUSE_COLS: 12,       // 집 가로 (10 → 12)
  HOUSE_ROWS: 10,       // 집 세로 (8 → 10)
  FIELD_COLS: 30,       // 필드 가로 (20 → 30)
  FIELD_ROWS: 20,       // 필드 세로 (12 → 20)
};

export default {
  VILLAGE_MAP,
  HOUSE_MAP,
  TILE_INFO,
  MAP_CONFIG,
};
