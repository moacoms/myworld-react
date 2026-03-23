import { createContext, useContext, useReducer, useCallback } from 'react';
import { ITEMS_DB } from '../data';

// 초기 상태
const initialState = {
  screen: "title", // title, village, field, combat, house

  // 플레이어 정보
  playerName: "",
  gender: null,
  customColors: { hair: '#8B4513', clothes: '#4169E1', shoes: '#8B4513' },
  saveId: null,

  // 플레이어 스탯
  player: null,
  /* player 구조:
  {
    level: 1,
    hp: 100, maxHp: 100,
    atk: 5, def: 2,
    exp: 0, nextExp: 30,
    energy: 100, maxEnergy: 100,
    mana: 50, maxMana: 50,
  }
  */

  // 인벤토리 & 창고
  inventory: {},
  storage: {},
  // 장비 - 리니지 스타일 강화 포함 { id, enhance }
  equipped: {
    weapon: null,    // { id: 'ironSword', enhance: 3 } 또는 null
    shield: null,
    armor: null,
    shoes: null,
    accessory: null,
    wings: null,
  },
  gold: 50,

  // 부드러운 이동을 위한 서브픽셀 위치
  smoothPos: { x: 0, y: 0 },
  moveDir: { x: 0, y: 0 },  // 현재 이동 방향 (8방향)
  isMoving: false,

  // 위치 정보
  vilPos: { x: 10, y: 5 },
  fieldPos: { x: 10, y: 6 },
  housePos: { x: 5, y: 6 },  // [신규] 집 내부 위치
  currentZone: 0,

  // 필드 상태
  fieldItems: [],
  fieldMonsters: [],
  randomBoxes: [],
  secretPortals: [],

  // 전투 상태
  combat: null,
  combatLog: [],

  // 공격 애니메이션
  attacking: false,
  attackDir: { x: 1, y: 0 },
  attackFrame: 0,

  // 모달
  modalType: null,
  modalData: null,

  // 알림
  _notification: null,
};

// 레벨업 경험치 계산
export function expForLevel(lv) {
  return lv * 30 + (lv - 1) * 15;
}

// 총 스탯 계산 (강화 보너스 포함)
export function getStats(state) {
  if (!state.player) return { atk: 0, def: 0 };
  let atk = state.player.atk;
  let def = state.player.def;

  Object.values(state.equipped).forEach(equip => {
    if (!equip) return;
    // 새 포맷: { id, enhance } 또는 구버전: string
    const itemId = typeof equip === 'string' ? equip : equip.id;
    const enhance = typeof equip === 'object' ? (equip.enhance || 0) : 0;
    const item = ITEMS_DB[itemId];

    if (item) {
      // 기본 스탯
      if (item.atk) atk += item.atk;
      if (item.def) def += item.def;
      // 강화 보너스 (강화 레벨당 +1~2)
      if (enhance > 0) {
        if (item.atk) atk += Math.floor(enhance * 1.5);
        if (item.def) def += Math.floor(enhance * 1.2);
      }
    }
  });

  return { atk, def };
}

// 강화 성공 확률 (리니지 스타일)
export function getEnhanceRate(currentLevel) {
  const rates = {
    0: 100, // +0 → +1: 100%
    1: 90,  // +1 → +2: 90%
    2: 80,  // +2 → +3: 80%
    3: 70,  // +3 → +4: 70%
    4: 60,  // +4 → +5: 60%
    5: 50,  // +5 → +6: 50%
    6: 40,  // +6 → +7: 40%
    7: 30,  // +7 → +8: 30%
    8: 20,  // +8 → +9: 20%
    9: 10,  // +9 → +10: 10%
  };
  return rates[currentLevel] ?? 5;
}

// 강화 비용 (골드)
export function getEnhanceCost(currentLevel) {
  return 100 * Math.pow(2, currentLevel); // 100, 200, 400, 800...
}

// 아이템 판매가 계산
export function getSellPrice(itemId) {
  const item = ITEMS_DB[itemId];
  if (!item) return 0;
  // 장비류는 높은 가격
  if (['weapon', 'shield', 'armor', 'shoes', 'accessory', 'wings'].includes(item.type)) {
    const baseValue = (item.atk || 0) * 15 + (item.def || 0) * 12;
    return Math.max(20, baseValue);
  }
  // 소모품/재료
  const prices = {
    wood: 5, stone: 5, herb: 8, slimeGel: 10, wolfFang: 15,
    feather: 12, leather: 20, gem: 100, starFragment: 150, dragonScale: 300,
    meat: 12, apple: 5, potion: 25, superPotion: 60, goldenApple: 40,
    energyDrink: 15, manaCrystal: 20,
  };
  return prices[itemId] || 10;
}

// 액션 타입
const ActionTypes = {
  // 화면 전환
  SET_SCREEN: 'SET_SCREEN',

  // 캐릭터 생성/로드
  CREATE_CHARACTER: 'CREATE_CHARACTER',
  LOAD_GAME: 'LOAD_GAME',

  // 플레이어 상태
  UPDATE_PLAYER: 'UPDATE_PLAYER',
  GAIN_EXP: 'GAIN_EXP',
  TAKE_DAMAGE: 'TAKE_DAMAGE',
  HEAL: 'HEAL',
  USE_ENERGY: 'USE_ENERGY',      // [신규]
  USE_MANA: 'USE_MANA',          // [신규]
  RESTORE_ENERGY: 'RESTORE_ENERGY', // [신규]
  RESTORE_MANA: 'RESTORE_MANA',     // [신규]
  FULL_REST: 'FULL_REST',        // [신규] 집에서 완전 회복

  // 인벤토리
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  EQUIP_ITEM: 'EQUIP_ITEM',
  UNEQUIP_ITEM: 'UNEQUIP_ITEM',
  USE_ITEM: 'USE_ITEM',

  // [신규] 창고
  STORE_ITEM: 'STORE_ITEM',
  WITHDRAW_ITEM: 'WITHDRAW_ITEM',

  // 골드
  ADD_GOLD: 'ADD_GOLD',
  REMOVE_GOLD: 'REMOVE_GOLD',

  // 이동
  SET_POSITION: 'SET_POSITION',
  SET_ZONE: 'SET_ZONE',

  // 필드
  SET_FIELD_DATA: 'SET_FIELD_DATA',
  REMOVE_FIELD_ITEM: 'REMOVE_FIELD_ITEM',
  REMOVE_FIELD_MONSTER: 'REMOVE_FIELD_MONSTER',
  UPDATE_MONSTER_HP: 'UPDATE_MONSTER_HP',
  MOVE_MONSTER: 'MOVE_MONSTER',
  REMOVE_RANDOM_BOX: 'REMOVE_RANDOM_BOX',
  REMOVE_SECRET_PORTAL: 'REMOVE_SECRET_PORTAL',

  // 전투
  START_COMBAT: 'START_COMBAT',
  END_COMBAT: 'END_COMBAT',
  ADD_COMBAT_LOG: 'ADD_COMBAT_LOG',
  UPDATE_COMBAT: 'UPDATE_COMBAT',

  // 공격 애니메이션
  SET_ATTACKING: 'SET_ATTACKING',
  SET_ATTACK_FRAME: 'SET_ATTACK_FRAME',

  // 모달
  OPEN_MODAL: 'OPEN_MODAL',
  CLOSE_MODAL: 'CLOSE_MODAL',

  // 커스텀 색상
  SET_CUSTOM_COLORS: 'SET_CUSTOM_COLORS',

  // 알림
  SET_NOTIFICATION: 'SET_NOTIFICATION',

  // [신규] 리니지 스타일 강화
  ENHANCE_ITEM: 'ENHANCE_ITEM',

  // [신규] 아이템 판매
  SELL_ITEM: 'SELL_ITEM',
  SELL_EQUIPPED: 'SELL_EQUIPPED',

  // [신규] 부드러운 이동
  SET_SMOOTH_POS: 'SET_SMOOTH_POS',
  SET_MOVE_DIR: 'SET_MOVE_DIR',
  SET_IS_MOVING: 'SET_IS_MOVING',
};

// 리듀서
function gameReducer(state, action) {
  switch (action.type) {
    case ActionTypes.SET_SCREEN:
      return { ...state, screen: action.payload };

    case ActionTypes.CREATE_CHARACTER: {
      const { name, gender, customColors } = action.payload;
      return {
        ...state,
        saveId: Date.now(),
        playerName: name,
        gender,
        customColors,
        player: {
          level: 1,
          hp: 100, maxHp: 100,
          atk: 5, def: 2,
          exp: 0, nextExp: expForLevel(1),
          energy: 100, maxEnergy: 100,
          mana: 50, maxMana: 50,
        },
        inventory: { wood: 3, apple: 2 },
        storage: {},
        equipped: { weapon: null, shield: null, armor: null, shoes: null, accessory: null, wings: null },
        gold: 50,
        vilPos: { x: 10, y: 5 },
        screen: 'village',
      };
    }

    case ActionTypes.LOAD_GAME: {
      const save = action.payload;
      return {
        ...state,
        saveId: save.id,
        playerName: save.name,
        gender: save.gender,
        customColors: save.customColors || { hair: '#8B4513', clothes: '#4169E1', shoes: '#8B4513' },
        player: {
          ...save.player,
          energy: save.player.energy ?? 100,
          maxEnergy: save.player.maxEnergy ?? 100,
          mana: save.player.mana ?? 50,
          maxMana: save.player.maxMana ?? 50,
        },
        inventory: save.inventory || {},
        storage: save.storage || {},
        equipped: {
          weapon: save.equipped?.weapon || null,
          shield: save.equipped?.shield || null,
          armor: save.equipped?.armor || null,
          shoes: save.equipped?.shoes || null,
          accessory: save.equipped?.accessory || null,
          wings: save.equipped?.wings || null,
        },
        gold: save.gold,
        vilPos: save.vilPos || { x: 10, y: 5 },
        currentZone: save.currentZone || 0,
        screen: 'village',
      };
    }

    case ActionTypes.UPDATE_PLAYER:
      return { ...state, player: { ...state.player, ...action.payload } };

    case ActionTypes.GAIN_EXP: {
      const p = { ...state.player };
      p.exp += action.payload;
      const levelUps = [];

      while (p.exp >= p.nextExp) {
        p.exp -= p.nextExp;
        p.level++;
        p.maxHp += 15;
        p.hp = p.maxHp;
        p.atk += 2;
        p.def += 1;
        p.maxEnergy += 10;
        p.energy = p.maxEnergy;
        p.maxMana += 5;
        p.mana = p.maxMana;
        p.nextExp = expForLevel(p.level);
        levelUps.push(p.level);
      }

      return { ...state, player: p, _levelUps: levelUps };
    }

    case ActionTypes.TAKE_DAMAGE: {
      const newHp = Math.max(0, state.player.hp - action.payload);
      return { ...state, player: { ...state.player, hp: newHp } };
    }

    case ActionTypes.HEAL: {
      const newHp = Math.min(state.player.maxHp, state.player.hp + action.payload);
      return { ...state, player: { ...state.player, hp: newHp } };
    }

    case ActionTypes.USE_ENERGY: {
      const newEnergy = Math.max(0, state.player.energy - action.payload);
      return { ...state, player: { ...state.player, energy: newEnergy } };
    }

    case ActionTypes.USE_MANA: {
      const newMana = Math.max(0, state.player.mana - action.payload);
      return { ...state, player: { ...state.player, mana: newMana } };
    }

    case ActionTypes.RESTORE_ENERGY: {
      const newEnergy = Math.min(state.player.maxEnergy, state.player.energy + action.payload);
      return { ...state, player: { ...state.player, energy: newEnergy } };
    }

    case ActionTypes.RESTORE_MANA: {
      const newMana = Math.min(state.player.maxMana, state.player.mana + action.payload);
      return { ...state, player: { ...state.player, mana: newMana } };
    }

    case ActionTypes.FULL_REST:
      return {
        ...state,
        player: {
          ...state.player,
          hp: state.player.maxHp,
          energy: state.player.maxEnergy,
          mana: state.player.maxMana,
        },
      };

    case ActionTypes.ADD_ITEM: {
      const { id, count = 1 } = action.payload;
      return {
        ...state,
        inventory: {
          ...state.inventory,
          [id]: (state.inventory[id] || 0) + count,
        },
      };
    }

    case ActionTypes.REMOVE_ITEM: {
      const { id, count = 1 } = action.payload;
      const newCount = (state.inventory[id] || 0) - count;
      const newInventory = { ...state.inventory };
      if (newCount <= 0) {
        delete newInventory[id];
      } else {
        newInventory[id] = newCount;
      }
      return { ...state, inventory: newInventory };
    }

    case ActionTypes.EQUIP_ITEM: {
      const { itemId, slot } = action.payload;
      const oldEquip = state.equipped[slot];
      let newInventory = { ...state.inventory };

      // 기존 장비 인벤토리로 (강화 정보 무시, 원본 아이템으로)
      if (oldEquip) {
        const oldItemId = typeof oldEquip === 'string' ? oldEquip : oldEquip.id;
        // 강화된 아이템은 인벤토리에 넣지 않음 (강화 정보 손실 방지)
        // 강화 안된 것만 인벤토리로
        if (typeof oldEquip === 'string' || oldEquip.enhance === 0) {
          newInventory[oldItemId] = (newInventory[oldItemId] || 0) + 1;
        }
      }
      // 새 장비 인벤토리에서 제거
      if (newInventory[itemId]) {
        newInventory[itemId]--;
        if (newInventory[itemId] <= 0) delete newInventory[itemId];
      }

      return {
        ...state,
        equipped: { ...state.equipped, [slot]: { id: itemId, enhance: 0 } },
        inventory: newInventory,
      };
    }

    case ActionTypes.UNEQUIP_ITEM: {
      const slot = action.payload;
      const equip = state.equipped[slot];
      if (!equip) return state;

      const itemId = typeof equip === 'string' ? equip : equip.id;
      const enhance = typeof equip === 'object' ? (equip.enhance || 0) : 0;

      // 강화된 아이템은 그냥 해제 (인벤토리에 들어가면 강화 정보 손실)
      // 실제로는 강화된 아이템을 별도 관리해야 하지만 간단히 처리
      if (enhance > 0) {
        // 강화된 아이템은 해제 불가 (판매만 가능)
        return state;
      }

      return {
        ...state,
        equipped: { ...state.equipped, [slot]: null },
        inventory: {
          ...state.inventory,
          [itemId]: (state.inventory[itemId] || 0) + 1,
        },
      };
    }

    case ActionTypes.USE_ITEM: {
      const itemId = action.payload;
      const item = ITEMS_DB[itemId];
      if (!item || !state.inventory[itemId]) return state;

      let newState = { ...state };
      const newInventory = { ...state.inventory };
      newInventory[itemId]--;
      if (newInventory[itemId] <= 0) delete newInventory[itemId];
      newState.inventory = newInventory;

      // 아이템 효과 적용
      if (item.type === 'food' && item.heal) {
        const newHp = Math.min(state.player.maxHp, state.player.hp + item.heal);
        newState.player = { ...state.player, hp: newHp };
      }
      if (item.type === 'energy' && item.energyRestore) {
        const newEnergy = Math.min(state.player.maxEnergy, state.player.energy + item.energyRestore);
        newState.player = { ...newState.player, energy: newEnergy };
      }
      if (item.type === 'mana' && item.manaRestore) {
        const newMana = Math.min(state.player.maxMana, state.player.mana + item.manaRestore);
        newState.player = { ...newState.player, mana: newMana };
      }

      return newState;
    }

    case ActionTypes.STORE_ITEM: {
      const { id, count = 1 } = action.payload;
      const invCount = state.inventory[id] || 0;
      if (invCount < count) return state;

      const newInventory = { ...state.inventory };
      newInventory[id] = invCount - count;
      if (newInventory[id] <= 0) delete newInventory[id];

      return {
        ...state,
        inventory: newInventory,
        storage: {
          ...state.storage,
          [id]: (state.storage[id] || 0) + count,
        },
      };
    }

    case ActionTypes.WITHDRAW_ITEM: {
      const { id, count = 1 } = action.payload;
      const storageCount = state.storage[id] || 0;
      if (storageCount < count) return state;

      const newStorage = { ...state.storage };
      newStorage[id] = storageCount - count;
      if (newStorage[id] <= 0) delete newStorage[id];

      return {
        ...state,
        storage: newStorage,
        inventory: {
          ...state.inventory,
          [id]: (state.inventory[id] || 0) + count,
        },
      };
    }

    case ActionTypes.ADD_GOLD:
      return { ...state, gold: state.gold + action.payload };

    case ActionTypes.REMOVE_GOLD:
      return { ...state, gold: Math.max(0, state.gold - action.payload) };

    case ActionTypes.SET_POSITION: {
      const { type, pos } = action.payload;
      if (type === 'village') return { ...state, vilPos: pos };
      if (type === 'field') return { ...state, fieldPos: pos };
      if (type === 'house') return { ...state, housePos: pos };
      return state;
    }

    case ActionTypes.SET_ZONE:
      return { ...state, currentZone: action.payload };

    case ActionTypes.SET_FIELD_DATA:
      return {
        ...state,
        fieldItems: action.payload.items || [],
        fieldMonsters: action.payload.monsters || [],
        randomBoxes: action.payload.boxes || [],
        secretPortals: action.payload.portals || [],
      };

    case ActionTypes.REMOVE_FIELD_ITEM: {
      const idx = action.payload;
      return {
        ...state,
        fieldItems: state.fieldItems.filter((_, i) => i !== idx),
      };
    }

    case ActionTypes.REMOVE_FIELD_MONSTER: {
      const idx = action.payload;
      return {
        ...state,
        fieldMonsters: state.fieldMonsters.filter((_, i) => i !== idx),
      };
    }

    case ActionTypes.UPDATE_MONSTER_HP: {
      const { idx, hp } = action.payload;
      const monsters = [...state.fieldMonsters];
      if (monsters[idx]) {
        monsters[idx] = { ...monsters[idx], currentHp: hp };
      }
      return { ...state, fieldMonsters: monsters };
    }

    case ActionTypes.MOVE_MONSTER: {
      const { idx, x, y } = action.payload;
      const monsters = [...state.fieldMonsters];
      if (monsters[idx]) {
        monsters[idx] = { ...monsters[idx], x, y };
      }
      return { ...state, fieldMonsters: monsters };
    }

    case ActionTypes.REMOVE_RANDOM_BOX: {
      const idx = action.payload;
      return {
        ...state,
        randomBoxes: state.randomBoxes.filter((_, i) => i !== idx),
      };
    }

    case ActionTypes.REMOVE_SECRET_PORTAL: {
      const idx = action.payload;
      return {
        ...state,
        secretPortals: state.secretPortals.filter((_, i) => i !== idx),
      };
    }

    case ActionTypes.START_COMBAT:
      return {
        ...state,
        screen: 'combat',
        combat: action.payload,
        combatLog: [],
      };

    case ActionTypes.END_COMBAT:
      return {
        ...state,
        combat: null,
        combatLog: [],
      };

    case ActionTypes.ADD_COMBAT_LOG:
      return {
        ...state,
        combatLog: [...state.combatLog, action.payload],
      };

    case ActionTypes.UPDATE_COMBAT:
      return {
        ...state,
        combat: { ...state.combat, ...action.payload },
      };

    case ActionTypes.SET_ATTACKING:
      return {
        ...state,
        attacking: action.payload.attacking,
        attackDir: action.payload.dir || state.attackDir,
      };

    case ActionTypes.SET_ATTACK_FRAME:
      return { ...state, attackFrame: action.payload };

    case ActionTypes.OPEN_MODAL:
      return {
        ...state,
        modalType: action.payload.type,
        modalData: action.payload.data || null,
      };

    case ActionTypes.CLOSE_MODAL:
      return { ...state, modalType: null, modalData: null };

    case ActionTypes.SET_CUSTOM_COLORS:
      return { ...state, customColors: action.payload };

    case ActionTypes.SET_NOTIFICATION:
      return { ...state, _notification: action.payload };

    // [신규] 리니지 스타일 강화
    case ActionTypes.ENHANCE_ITEM: {
      const { slot, success, destroy } = action.payload;
      const equipped = state.equipped[slot];
      if (!equipped) return state;

      const itemId = typeof equipped === 'string' ? equipped : equipped.id;
      const currentEnhance = typeof equipped === 'object' ? (equipped.enhance || 0) : 0;

      if (destroy) {
        // 강화 실패로 파괴됨
        return {
          ...state,
          equipped: { ...state.equipped, [slot]: null },
        };
      }

      if (success) {
        // 강화 성공
        return {
          ...state,
          equipped: {
            ...state.equipped,
            [slot]: { id: itemId, enhance: currentEnhance + 1 },
          },
        };
      } else {
        // 강화 실패 (하락) - +4 이상에서만
        const newEnhance = currentEnhance >= 4 ? currentEnhance - 1 : currentEnhance;
        return {
          ...state,
          equipped: {
            ...state.equipped,
            [slot]: { id: itemId, enhance: newEnhance },
          },
        };
      }
    }

    // [신규] 아이템 판매
    case ActionTypes.SELL_ITEM: {
      const { id, count = 1, price } = action.payload;
      const invCount = state.inventory[id] || 0;
      if (invCount < count) return state;

      const newInventory = { ...state.inventory };
      newInventory[id] = invCount - count;
      if (newInventory[id] <= 0) delete newInventory[id];

      return {
        ...state,
        inventory: newInventory,
        gold: state.gold + price,
      };
    }

    // [신규] 장착 중인 아이템 판매
    case ActionTypes.SELL_EQUIPPED: {
      const { slot, price } = action.payload;
      if (!state.equipped[slot]) return state;

      return {
        ...state,
        equipped: { ...state.equipped, [slot]: null },
        gold: state.gold + price,
      };
    }

    // [신규] 부드러운 이동
    case ActionTypes.SET_SMOOTH_POS:
      return { ...state, smoothPos: action.payload };

    case ActionTypes.SET_MOVE_DIR:
      return { ...state, moveDir: action.payload };

    case ActionTypes.SET_IS_MOVING:
      return { ...state, isMoving: action.payload };

    default:
      return state;
  }
}

// Context 생성
const GameContext = createContext(null);
const GameDispatchContext = createContext(null);

// Provider 컴포넌트
export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  return (
    <GameContext.Provider value={state}>
      <GameDispatchContext.Provider value={dispatch}>
        {children}
      </GameDispatchContext.Provider>
    </GameContext.Provider>
  );
}

// 커스텀 훅
export function useGameState() {
  const context = useContext(GameContext);
  if (context === null) {
    throw new Error('useGameState must be used within a GameProvider');
  }
  return context;
}

export function useGameDispatch() {
  const context = useContext(GameDispatchContext);
  if (context === null) {
    throw new Error('useGameDispatch must be used within a GameProvider');
  }
  return context;
}

// 액션 생성 훅
export function useGameActions() {
  const dispatch = useGameDispatch();

  return {
    setScreen: useCallback((screen) =>
      dispatch({ type: ActionTypes.SET_SCREEN, payload: screen }), [dispatch]),

    createCharacter: useCallback((name, gender, customColors) =>
      dispatch({ type: ActionTypes.CREATE_CHARACTER, payload: { name, gender, customColors } }), [dispatch]),

    loadGame: useCallback((saveData) =>
      dispatch({ type: ActionTypes.LOAD_GAME, payload: saveData }), [dispatch]),

    gainExp: useCallback((amount) =>
      dispatch({ type: ActionTypes.GAIN_EXP, payload: amount }), [dispatch]),

    takeDamage: useCallback((amount) =>
      dispatch({ type: ActionTypes.TAKE_DAMAGE, payload: amount }), [dispatch]),

    heal: useCallback((amount) =>
      dispatch({ type: ActionTypes.HEAL, payload: amount }), [dispatch]),

    useEnergy: useCallback((amount) =>
      dispatch({ type: ActionTypes.USE_ENERGY, payload: amount }), [dispatch]),

    useMana: useCallback((amount) =>
      dispatch({ type: ActionTypes.USE_MANA, payload: amount }), [dispatch]),

    restoreEnergy: useCallback((amount) =>
      dispatch({ type: ActionTypes.RESTORE_ENERGY, payload: amount }), [dispatch]),

    restoreMana: useCallback((amount) =>
      dispatch({ type: ActionTypes.RESTORE_MANA, payload: amount }), [dispatch]),

    fullRest: useCallback(() =>
      dispatch({ type: ActionTypes.FULL_REST }), [dispatch]),

    addItem: useCallback((id, count = 1) =>
      dispatch({ type: ActionTypes.ADD_ITEM, payload: { id, count } }), [dispatch]),

    removeItem: useCallback((id, count = 1) =>
      dispatch({ type: ActionTypes.REMOVE_ITEM, payload: { id, count } }), [dispatch]),

    equipItem: useCallback((itemId, slot) =>
      dispatch({ type: ActionTypes.EQUIP_ITEM, payload: { itemId, slot } }), [dispatch]),

    unequipItem: useCallback((slot) =>
      dispatch({ type: ActionTypes.UNEQUIP_ITEM, payload: slot }), [dispatch]),

    useItem: useCallback((itemId) =>
      dispatch({ type: ActionTypes.USE_ITEM, payload: itemId }), [dispatch]),

    storeItem: useCallback((id, count = 1) =>
      dispatch({ type: ActionTypes.STORE_ITEM, payload: { id, count } }), [dispatch]),

    withdrawItem: useCallback((id, count = 1) =>
      dispatch({ type: ActionTypes.WITHDRAW_ITEM, payload: { id, count } }), [dispatch]),

    addGold: useCallback((amount) =>
      dispatch({ type: ActionTypes.ADD_GOLD, payload: amount }), [dispatch]),

    removeGold: useCallback((amount) =>
      dispatch({ type: ActionTypes.REMOVE_GOLD, payload: amount }), [dispatch]),

    setPosition: useCallback((type, pos) =>
      dispatch({ type: ActionTypes.SET_POSITION, payload: { type, pos } }), [dispatch]),

    setZone: useCallback((zoneId) =>
      dispatch({ type: ActionTypes.SET_ZONE, payload: zoneId }), [dispatch]),

    setFieldData: useCallback((data) =>
      dispatch({ type: ActionTypes.SET_FIELD_DATA, payload: data }), [dispatch]),

    removeFieldItem: useCallback((idx) =>
      dispatch({ type: ActionTypes.REMOVE_FIELD_ITEM, payload: idx }), [dispatch]),

    removeFieldMonster: useCallback((idx) =>
      dispatch({ type: ActionTypes.REMOVE_FIELD_MONSTER, payload: idx }), [dispatch]),

    updateMonsterHp: useCallback((idx, hp) =>
      dispatch({ type: ActionTypes.UPDATE_MONSTER_HP, payload: { idx, hp } }), [dispatch]),

    moveMonster: useCallback((idx, x, y) =>
      dispatch({ type: ActionTypes.MOVE_MONSTER, payload: { idx, x, y } }), [dispatch]),

    removeRandomBox: useCallback((idx) =>
      dispatch({ type: ActionTypes.REMOVE_RANDOM_BOX, payload: idx }), [dispatch]),

    removeSecretPortal: useCallback((idx) =>
      dispatch({ type: ActionTypes.REMOVE_SECRET_PORTAL, payload: idx }), [dispatch]),

    startCombat: useCallback((combatData) =>
      dispatch({ type: ActionTypes.START_COMBAT, payload: combatData }), [dispatch]),

    endCombat: useCallback(() =>
      dispatch({ type: ActionTypes.END_COMBAT }), [dispatch]),

    addCombatLog: useCallback((message) =>
      dispatch({ type: ActionTypes.ADD_COMBAT_LOG, payload: message }), [dispatch]),

    updateCombat: useCallback((data) =>
      dispatch({ type: ActionTypes.UPDATE_COMBAT, payload: data }), [dispatch]),

    setAttacking: useCallback((attacking, dir) =>
      dispatch({ type: ActionTypes.SET_ATTACKING, payload: { attacking, dir } }), [dispatch]),

    setAttackFrame: useCallback((frame) =>
      dispatch({ type: ActionTypes.SET_ATTACK_FRAME, payload: frame }), [dispatch]),

    openModal: useCallback((type, data) =>
      dispatch({ type: ActionTypes.OPEN_MODAL, payload: { type, data } }), [dispatch]),

    closeModal: useCallback(() =>
      dispatch({ type: ActionTypes.CLOSE_MODAL }), [dispatch]),

    setCustomColors: useCallback((colors) =>
      dispatch({ type: ActionTypes.SET_CUSTOM_COLORS, payload: colors }), [dispatch]),

    notify: useCallback((message) => {
      dispatch({ type: ActionTypes.SET_NOTIFICATION, payload: message });
      setTimeout(() => {
        dispatch({ type: ActionTypes.SET_NOTIFICATION, payload: null });
      }, 2000);
    }, [dispatch]),

    // [신규] 리니지 스타일 강화
    enhanceItem: useCallback((slot, success, destroy = false) =>
      dispatch({ type: ActionTypes.ENHANCE_ITEM, payload: { slot, success, destroy } }), [dispatch]),

    // [신규] 아이템 판매
    sellItem: useCallback((id, count, price) =>
      dispatch({ type: ActionTypes.SELL_ITEM, payload: { id, count, price } }), [dispatch]),

    sellEquipped: useCallback((slot, price) =>
      dispatch({ type: ActionTypes.SELL_EQUIPPED, payload: { slot, price } }), [dispatch]),

    // [신규] 부드러운 이동
    setSmoothPos: useCallback((pos) =>
      dispatch({ type: ActionTypes.SET_SMOOTH_POS, payload: pos }), [dispatch]),

    setMoveDir: useCallback((dir) =>
      dispatch({ type: ActionTypes.SET_MOVE_DIR, payload: dir }), [dispatch]),

    setIsMoving: useCallback((moving) =>
      dispatch({ type: ActionTypes.SET_IS_MOVING, payload: moving }), [dispatch]),
  };
}

export { ActionTypes };
export default GameContext;
