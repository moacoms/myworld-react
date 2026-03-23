// 제작 레시피
export const RECIPES = [
  // 무기
  { name: "나무 검", result: "woodSword", ingredients: { wood: 5 } },
  { name: "돌 검", result: "stoneSword", ingredients: { wood: 3, stone: 5 } },
  { name: "강철 검", result: "ironSword", ingredients: { stone: 10, wolfFang: 3, gem: 1 } },
  { name: "전설의 검", result: "legendSword", ingredients: { dragonScale: 3, gem: 5, starFragment: 2 } },

  // 방패
  { name: "나무 방패", result: "woodShield", ingredients: { wood: 8 } },
  { name: "강철 방패", result: "ironShield", ingredients: { stone: 8, slimeGel: 5 } },
  { name: "용의 방패", result: "dragonShield", ingredients: { dragonScale: 3, gem: 2, stone: 10 } },

  // 갑옷
  { name: "가죽 갑옷", result: "leatherArmor", ingredients: { leather: 5, slimeGel: 3 } },
  { name: "강철 갑옷", result: "ironArmor", ingredients: { stone: 12, leather: 5, wolfFang: 2 } },
  { name: "용의 갑옷", result: "dragonArmor", ingredients: { dragonScale: 5, leather: 5, gem: 3 } },

  // 신발
  { name: "가죽 신발", result: "leatherShoes", ingredients: { leather: 3, slimeGel: 2 } },
  { name: "강철 부츠", result: "ironBoots", ingredients: { stone: 6, leather: 3, wolfFang: 1 } },
  { name: "용의 부츠", result: "dragonBoots", ingredients: { dragonScale: 2, leather: 4, gem: 2 } },

  // 소모품
  { name: "포션", result: "potion", ingredients: { herb: 3, slimeGel: 2 } },
  { name: "고급 포션", result: "superPotion", ingredients: { potion: 2, gem: 1, starFragment: 1 } },

  // 장신구
  { name: "마법 반지", result: "ring", ingredients: { gem: 3, wolfFang: 2, feather: 5 } },
  { name: "별의 반지", result: "starRing", ingredients: { starFragment: 5, gem: 3, dragonScale: 1 } },
  { name: "보호의 목걸이", result: "necklace", ingredients: { gem: 2, feather: 3, slimeGel: 4 } },

  // [신규] 날개
  { name: "깃털 날개", result: "featherWings", ingredients: { feather: 20, leather: 5, slimeGel: 10 } },
  { name: "천사 날개", result: "angelWings", ingredients: { featherWings: 1, starFragment: 5, gem: 5 } },
  { name: "용 날개", result: "dragonWings", ingredients: { angelWings: 1, dragonScale: 10, starFragment: 10 } },

  // [신규] 에너지/마나 아이템
  { name: "에너지 드링크", result: "energyDrink", ingredients: { apple: 3, herb: 2 } },
  { name: "마나 결정", result: "manaCrystal", ingredients: { gem: 2, starFragment: 1 } },
];

export default RECIPES;
