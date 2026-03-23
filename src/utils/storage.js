// 로컬 스토리지 저장/불러오기 유틸리티
const SAVE_KEY = "myworld_saves_v2";

export function getSavedGames() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveGame(gameState) {
  const saves = getSavedGames();
  const saveData = {
    id: gameState.saveId || Date.now(),
    name: gameState.playerName,
    gender: gameState.gender,
    customColors: gameState.customColors,
    player: gameState.player,
    inventory: gameState.inventory,
    storage: gameState.storage,
    equipped: gameState.equipped,
    gold: gameState.gold,
    vilPos: gameState.vilPos,
    currentZone: gameState.currentZone,
    savedAt: new Date().toISOString(),
  };

  const idx = saves.findIndex(s => s.id === saveData.id);
  if (idx >= 0) {
    saves[idx] = saveData;
  } else {
    saves.push(saveData);
  }

  localStorage.setItem(SAVE_KEY, JSON.stringify(saves));
  return saveData.id;
}

export function deleteSave(id) {
  const saves = getSavedGames().filter(s => s.id !== id);
  localStorage.setItem(SAVE_KEY, JSON.stringify(saves));
}

export default {
  getSavedGames,
  saveGame,
  deleteSave,
};
