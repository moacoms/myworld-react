// 아이템 데이터베이스
export const ITEMS_DB = {
  // 재료
  wood: { name: "나무", emoji: "🪵", type: "material", desc: "건축 재료" },
  stone: { name: "돌", emoji: "🪨", type: "material", desc: "단단한 재료" },
  herb: { name: "약초", emoji: "🌿", type: "material", desc: "포션 재료" },
  slimeGel: { name: "슬라임 젤", emoji: "💧", type: "material", desc: "슬라임 드롭" },
  wolfFang: { name: "늑대 이빨", emoji: "🦷", type: "material", desc: "늑대 드롭" },
  feather: { name: "깃털", emoji: "🪶", type: "material", desc: "새 드롭" },
  leather: { name: "가죽", emoji: "🟫", type: "material", desc: "방어구 재료" },
  gem: { name: "보석", emoji: "💎", type: "material", desc: "희귀 재료" },
  starFragment: { name: "별조각", emoji: "⭐", type: "material", desc: "비밀 재료" },
  dragonScale: { name: "용비늘", emoji: "🐲", type: "material", desc: "전설 재료" },

  // 음식
  meat: { name: "고기", emoji: "🍖", type: "food", heal: 20, desc: "체력 +20" },
  apple: { name: "사과", emoji: "🍎", type: "food", heal: 10, desc: "체력 +10" },
  potion: { name: "포션", emoji: "🧪", type: "food", heal: 50, desc: "체력 +50" },
  superPotion: { name: "고급 포션", emoji: "🧴", type: "food", heal: 100, desc: "체력 +100" },
  goldenApple: { name: "황금 사과", emoji: "🍏", type: "food", heal: 80, desc: "체력 +80 (희귀)" },

  // 특수 아이템
  mysteryBox: { name: "미스터리 박스", emoji: "🎁", type: "special", desc: "무엇이 들었을까?" },

  // 무기 (weapon)
  woodSword: { name: "나무 검", emoji: "🗡️", type: "weapon", atk: 3, desc: "공격력 +3" },
  stoneSword: { name: "돌 검", emoji: "⚔️", type: "weapon", atk: 6, desc: "공격력 +6" },
  ironSword: { name: "강철 검", emoji: "🔪", type: "weapon", atk: 10, desc: "공격력 +10" },
  legendSword: { name: "전설의 검", emoji: "⚔️", type: "weapon", atk: 15, desc: "공격력 +15" },

  // 방패 (shield)
  woodShield: { name: "나무 방패", emoji: "🛡️", type: "shield", def: 2, desc: "방어력 +2" },
  ironShield: { name: "강철 방패", emoji: "🛡️", type: "shield", def: 5, desc: "방어력 +5" },
  dragonShield: { name: "용의 방패", emoji: "🔰", type: "shield", def: 10, desc: "방어력 +10" },

  // 갑옷 (armor)
  leatherArmor: { name: "가죽 갑옷", emoji: "🦺", type: "armor", def: 5, desc: "방어력 +5" },
  ironArmor: { name: "강철 갑옷", emoji: "🎽", type: "armor", def: 8, desc: "방어력 +8" },
  dragonArmor: { name: "용의 갑옷", emoji: "👕", type: "armor", def: 12, desc: "방어력 +12" },

  // 신발 (shoes)
  leatherShoes: { name: "가죽 신발", emoji: "👟", type: "shoes", def: 1, spd: 1, desc: "방어력 +1" },
  ironBoots: { name: "강철 부츠", emoji: "🥾", type: "shoes", def: 3, spd: 1, desc: "방어력 +3" },
  dragonBoots: { name: "용의 부츠", emoji: "👢", type: "shoes", def: 5, atk: 2, desc: "방어력 +5, 공격력 +2" },

  // 장신구 (accessory)
  ring: { name: "마법 반지", emoji: "💍", type: "accessory", atk: 2, def: 2, desc: "공/방 +2" },
  starRing: { name: "별의 반지", emoji: "💫", type: "accessory", atk: 5, def: 5, desc: "공/방 +5" },
  necklace: { name: "보호의 목걸이", emoji: "📿", type: "accessory", def: 4, desc: "방어력 +4" },

  // [신규] 날개 (wings)
  featherWings: { name: "깃털 날개", emoji: "🪽", type: "wings", skyAccess: 1, desc: "하늘 초원 입장 가능" },
  angelWings: { name: "천사 날개", emoji: "😇", type: "wings", skyAccess: 2, atk: 3, desc: "하늘 도시 입장 가능, 공격력 +3" },
  dragonWings: { name: "용 날개", emoji: "🐲", type: "wings", skyAccess: 3, atk: 5, def: 3, desc: "모든 하늘 지역 + 전투 보너스" },

  // [신규] 에너지/마나 회복 아이템
  energyDrink: { name: "에너지 드링크", emoji: "🥤", type: "energy", energyRestore: 30, desc: "에너지 +30" },
  manaCrystal: { name: "마나 결정", emoji: "🔮", type: "mana", manaRestore: 20, desc: "마나 +20" },

  // [신규] 강화 스크롤 (리니지 스타일)
  enhanceScroll: { name: "강화 주문서", emoji: "📜", type: "scroll", desc: "장비 강화에 사용" },
  blessedScroll: { name: "축복받은 강화 주문서", emoji: "✨", type: "scroll", blessed: true, desc: "실패해도 파괴 안됨" },
  cursedScroll: { name: "저주받은 강화 주문서", emoji: "💀", type: "scroll", cursed: true, desc: "성공률 +20%, 실패 시 파괴" },
};

export default ITEMS_DB;
