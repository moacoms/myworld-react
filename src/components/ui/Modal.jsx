import { useState } from 'react';
import { useGameState, useGameActions, getStats, getEnhanceRate, getEnhanceCost, getSellPrice } from '../../context/GameContext';
import { ITEMS_DB, RECIPES, FIELD_ZONES, MONSTERS } from '../../data';
import './Modal.css';

function Modal() {
  const gameState = useGameState();
  const actions = useGameActions();

  if (!gameState.modalType) return null;

  const renderContent = () => {
    switch (gameState.modalType) {
      case 'inventory':
        return <InventoryModal gameState={gameState} actions={actions} />;
      case 'equip':
        return <EquipModal gameState={gameState} actions={actions} />;
      case 'status':
        return <StatusModal gameState={gameState} />;
      case 'shop':
        return <ShopModal gameState={gameState} actions={actions} />;
      case 'craft':
        return <CraftModal gameState={gameState} actions={actions} />;
      case 'field_select':
        return <FieldSelectModal gameState={gameState} actions={actions} />;
      case 'storage':
        return <StorageModal gameState={gameState} actions={actions} />;
      case 'quiz':
        return <QuizModal gameState={gameState} actions={actions} />;
      case 'enhance':
        return <EnhanceModal gameState={gameState} actions={actions} />;
      case 'sell':
        return <SellModal gameState={gameState} actions={actions} />;
      default:
        return null;
    }
  };

  return (
    <div className="modal-overlay" onClick={actions.closeModal}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {renderContent()}
        <button className="modal-close" onClick={actions.closeModal}>닫기</button>
      </div>
    </div>
  );
}

// 인벤토리 모달
function InventoryModal({ gameState, actions }) {
  const items = Object.entries(gameState.inventory);

  const handleUse = (itemId) => {
    const item = ITEMS_DB[itemId];
    if (item.type === 'food' || item.type === 'energy' || item.type === 'mana') {
      actions.useItem(itemId);
    }
  };

  return (
    <>
      <h3>🎒 가방</h3>
      {items.length === 0 ? (
        <p className="empty-text">비어있습니다</p>
      ) : (
        items.map(([id, count]) => {
          const item = ITEMS_DB[id];
          if (!item) return null;
          const canUse = ['food', 'energy', 'mana'].includes(item.type);

          return (
            <div key={id} className="item-row">
              <span className="emoji">{item.emoji}</span>
              <div className="info">
                <div>{item.name} x{count}</div>
                <div className="desc">{item.desc}</div>
              </div>
              {canUse && (
                <button className="sm-btn use" onClick={() => handleUse(id)}>사용</button>
              )}
            </div>
          );
        })
      )}
    </>
  );
}

// 장비 모달 (강화 레벨 표시)
function EquipModal({ gameState, actions }) {
  const slots = [
    { key: 'weapon', name: '무기', types: ['weapon'] },
    { key: 'shield', name: '방패', types: ['shield'] },
    { key: 'armor', name: '갑옷', types: ['armor'] },
    { key: 'shoes', name: '신발', types: ['shoes'] },
    { key: 'accessory', name: '장신구', types: ['accessory'] },
    { key: 'wings', name: '날개', types: ['wings'] },
  ];

  const getEquippable = (types) => {
    return Object.entries(gameState.inventory)
      .filter(([id]) => types.includes(ITEMS_DB[id]?.type))
      .map(([id, count]) => ({ id, count, ...ITEMS_DB[id] }));
  };

  const getEquipInfo = (slot) => {
    const equip = gameState.equipped[slot];
    if (!equip) return null;
    const itemId = typeof equip === 'string' ? equip : equip.id;
    const enhance = typeof equip === 'object' ? (equip.enhance || 0) : 0;
    const item = ITEMS_DB[itemId];
    return { itemId, enhance, item };
  };

  return (
    <>
      <h3>⚔️ 장비</h3>
      {slots.map(slot => {
        const equipInfo = getEquipInfo(slot.key);
        const available = getEquippable(slot.types);

        return (
          <div key={slot.key} className="equip-slot">
            <div className="slot-name">{slot.name}</div>
            <div className="slot-current">
              {equipInfo ? (
                <>
                  <span>
                    {equipInfo.item.emoji} {equipInfo.item.name}
                    {equipInfo.enhance > 0 && (
                      <span className="enhance-tag">+{equipInfo.enhance}</span>
                    )}
                  </span>
                  {equipInfo.enhance === 0 && (
                    <button
                      className="sm-btn unequip"
                      onClick={() => actions.unequipItem(slot.key)}
                    >
                      해제
                    </button>
                  )}
                  {equipInfo.enhance > 0 && (
                    <span className="enhance-hint-small">강화됨 (판매만 가능)</span>
                  )}
                </>
              ) : (
                <span className="no-equip">없음</span>
              )}
            </div>
            {available.length > 0 && !equipInfo && (
              <div className="slot-available">
                {available.map(item => (
                  <button
                    key={item.id}
                    className="sm-btn equip"
                    onClick={() => actions.equipItem(item.id, slot.key)}
                  >
                    {item.emoji} 장착
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

// 상태 모달
function StatusModal({ gameState }) {
  const { player } = gameState;
  const { atk, def } = getStats(gameState);

  return (
    <>
      <h3>📊 상태</h3>
      <div className="status-grid">
        <div className="status-item">
          <span className="status-label">이름</span>
          <span className="status-value">{gameState.playerName}</span>
        </div>
        <div className="status-item">
          <span className="status-label">레벨</span>
          <span className="status-value">{player.level}</span>
        </div>
        <div className="status-item">
          <span className="status-label">HP</span>
          <span className="status-value">{player.hp}/{player.maxHp}</span>
        </div>
        <div className="status-item">
          <span className="status-label">에너지</span>
          <span className="status-value">{player.energy}/{player.maxEnergy}</span>
        </div>
        <div className="status-item">
          <span className="status-label">마나</span>
          <span className="status-value">{player.mana}/{player.maxMana}</span>
        </div>
        <div className="status-item">
          <span className="status-label">공격력</span>
          <span className="status-value">{atk}</span>
        </div>
        <div className="status-item">
          <span className="status-label">방어력</span>
          <span className="status-value">{def}</span>
        </div>
        <div className="status-item">
          <span className="status-label">경험치</span>
          <span className="status-value">{player.exp}/{player.nextExp}</span>
        </div>
        <div className="status-item">
          <span className="status-label">골드</span>
          <span className="status-value">{gameState.gold}G</span>
        </div>
      </div>
    </>
  );
}

// 상점 모달 (구매/판매 탭)
function ShopModal({ gameState, actions }) {
  const [tab, setTab] = useState('buy');

  const shopItems = [
    { id: 'apple', price: 10 },
    { id: 'meat', price: 25 },
    { id: 'potion', price: 50 },
    { id: 'superPotion', price: 120 },
    { id: 'energyDrink', price: 30 },
    { id: 'manaCrystal', price: 40 },
    { id: 'woodSword', price: 100 },      // 테스트용 무기
    { id: 'enhanceScroll', price: 200 },
    { id: 'blessedScroll', price: 500 },
    { id: 'cursedScroll', price: 150 },   // 저주 스크롤 추가
  ];

  const handleBuy = (itemId, price) => {
    if (gameState.gold < price) {
      alert('골드가 부족합니다!');
      return;
    }
    actions.removeGold(price);
    actions.addItem(itemId);
  };

  const handleSell = (itemId) => {
    const price = getSellPrice(itemId);
    actions.sellItem(itemId, 1, price);
  };

  const inventory = Object.entries(gameState.inventory);

  return (
    <>
      <h3>🏪 상점</h3>
      <p className="shop-gold">💰 보유: {gameState.gold}G</p>

      <div className="shop-tabs">
        <button
          className={`shop-tab ${tab === 'buy' ? 'active' : ''}`}
          onClick={() => setTab('buy')}
        >
          구매
        </button>
        <button
          className={`shop-tab ${tab === 'sell' ? 'active' : ''}`}
          onClick={() => setTab('sell')}
        >
          판매
        </button>
      </div>

      {tab === 'buy' ? (
        shopItems.map(({ id, price }) => {
          const item = ITEMS_DB[id];
          return (
            <div key={id} className="item-row">
              <span className="emoji">{item.emoji}</span>
              <div className="info">
                <div>{item.name}</div>
                <div className="desc">{item.desc}</div>
              </div>
              <button
                className="sm-btn buy"
                onClick={() => handleBuy(id, price)}
                disabled={gameState.gold < price}
              >
                {price}G
              </button>
            </div>
          );
        })
      ) : (
        <>
          {inventory.length === 0 ? (
            <p className="empty-text">판매할 아이템이 없습니다</p>
          ) : (
            inventory.map(([id, count]) => {
              const item = ITEMS_DB[id];
              if (!item) return null;
              const price = getSellPrice(id);

              return (
                <div key={id} className="item-row">
                  <span className="emoji">{item.emoji}</span>
                  <div className="info">
                    <div>{item.name} x{count}</div>
                    <div className="desc sell-price">판매가: {price}G</div>
                  </div>
                  <button
                    className="sm-btn sell"
                    onClick={() => handleSell(id)}
                  >
                    판매
                  </button>
                </div>
              );
            })
          )}
        </>
      )}
    </>
  );
}

// 제작 모달
function CraftModal({ gameState, actions }) {
  const canCraft = (recipe) => {
    return Object.entries(recipe.ingredients).every(
      ([id, need]) => (gameState.inventory[id] || 0) >= need
    );
  };

  const handleCraft = (recipe) => {
    if (!canCraft(recipe)) return;

    Object.entries(recipe.ingredients).forEach(([id, count]) => {
      actions.removeItem(id, count);
    });
    actions.addItem(recipe.result);
  };

  return (
    <>
      <h3>🔨 제작</h3>
      {RECIPES.map((recipe, idx) => {
        const resultItem = ITEMS_DB[recipe.result];
        const craftable = canCraft(recipe);

        return (
          <div key={idx} className="item-row">
            <span className="emoji">{resultItem.emoji}</span>
            <div className="info">
              <div>{recipe.name}</div>
              <div className="ingredients">
                {Object.entries(recipe.ingredients).map(([id, need]) => {
                  const have = gameState.inventory[id] || 0;
                  const item = ITEMS_DB[id];
                  return (
                    <span
                      key={id}
                      className={`ingredient-tag ${have >= need ? 'has-enough' : 'not-enough'}`}
                    >
                      {item.emoji}{have}/{need}
                    </span>
                  );
                })}
              </div>
            </div>
            <button
              className="sm-btn craft"
              onClick={() => handleCraft(recipe)}
              disabled={!craftable}
            >
              제작
            </button>
          </div>
        );
      })}
    </>
  );
}

// 필드 선택 모달
function FieldSelectModal({ gameState, actions }) {
  const handleSelectZone = (zoneId) => {
    const zone = FIELD_ZONES[zoneId];

    // 레벨 체크
    if (gameState.player.level < zone.minLv) {
      alert(`레벨 ${zone.minLv} 이상 필요!`);
      return;
    }

    // 하늘 지역 날개 체크
    if (zone.skyAccess > 0) {
      const wingsEquip = gameState.equipped.wings;
      const wingsId = wingsEquip ? (typeof wingsEquip === 'string' ? wingsEquip : wingsEquip.id) : null;
      const wingsItem = wingsId ? ITEMS_DB[wingsId] : null;
      const skyAccess = wingsItem?.skyAccess || 0;

      if (skyAccess < zone.skyAccess) {
        alert(`${zone.name}에 가려면 더 좋은 날개가 필요합니다!`);
        return;
      }
    }

    actions.setZone(zoneId);
    actions.setPosition('field', { x: 10, y: 6 });
    actions.closeModal();
    actions.setScreen('field');
  };

  return (
    <>
      <h3>🗺️ 지역 선택</h3>
      {FIELD_ZONES.map((zone) => {
        const canEnter = gameState.player.level >= zone.minLv;
        const needsWings = zone.skyAccess > 0;

        return (
          <button
            key={zone.id}
            className={`zone-btn ${!canEnter ? 'locked' : ''}`}
            onClick={() => handleSelectZone(zone.id)}
          >
            <span className="zone-emoji">{zone.emoji}</span>
            <div className="zone-details">
              <div className="zone-name">{zone.name}</div>
              <div className="zone-level">
                Lv.{zone.minLv}+
                {needsWings && ' 🪽'}
              </div>
            </div>
          </button>
        );
      })}
    </>
  );
}

// 창고 모달 (신규)
function StorageModal({ gameState, actions }) {
  const inventory = Object.entries(gameState.inventory);
  const storage = Object.entries(gameState.storage);

  return (
    <>
      <h3>📦 창고</h3>

      <div className="storage-section">
        <h4>🎒 가방 → 창고</h4>
        {inventory.length === 0 ? (
          <p className="empty-text">가방이 비어있습니다</p>
        ) : (
          inventory.map(([id, count]) => {
            const item = ITEMS_DB[id];
            if (!item) return null;

            return (
              <div key={id} className="item-row">
                <span className="emoji">{item.emoji}</span>
                <div className="info">
                  <div>{item.name} x{count}</div>
                </div>
                <button
                  className="sm-btn store"
                  onClick={() => actions.storeItem(id)}
                >
                  보관
                </button>
              </div>
            );
          })
        )}
      </div>

      <div className="storage-section">
        <h4>📦 창고 → 가방</h4>
        {storage.length === 0 ? (
          <p className="empty-text">창고가 비어있습니다</p>
        ) : (
          storage.map(([id, count]) => {
            const item = ITEMS_DB[id];
            if (!item) return null;

            return (
              <div key={id} className="item-row">
                <span className="emoji">{item.emoji}</span>
                <div className="info">
                  <div>{item.name} x{count}</div>
                </div>
                <button
                  className="sm-btn withdraw"
                  onClick={() => actions.withdrawItem(id)}
                >
                  꺼내기
                </button>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}

// 구구단 퀴즈 모달
function QuizModal({ gameState, actions }) {
  const [answer, setAnswer] = useState('');
  const quizData = gameState.modalData;

  if (!quizData) return null;

  const handleSubmit = () => {
    const userAnswer = parseInt(answer);

    if (userAnswer === quizData.answer) {
      // 정답! 보상 지급
      actions.closeModal();
      actions.removeRandomBox(quizData.boxIdx);

      const rewards = ['gem', 'potion', 'goldenApple', 'starFragment', 'superPotion'];
      const reward = rewards[Math.floor(Math.random() * rewards.length)];
      actions.addItem(reward);
      const goldReward = 20 + Math.floor(Math.random() * 30);
      actions.addGold(goldReward);

      actions.notify(`🎉 정답! ${ITEMS_DB[reward]?.emoji || '🎁'}${ITEMS_DB[reward]?.name || reward} + ${goldReward}G 획득!`);
    } else {
      // 오답! 수호자 몬스터 등장
      actions.closeModal();
      actions.removeRandomBox(quizData.boxIdx);

      const guardian = MONSTERS.guardian;
      if (guardian) {
        actions.notify('💀 오답! 수호자가 나타났다!');

        setTimeout(() => {
          actions.startCombat({
            monster: { ...guardian, id: 'guardian', currentHp: guardian.hp },
            monsterHp: guardian.hp,
            turn: 'player',
          });
        }, 500);
      }
    }
  };

  return (
    <>
      <h3>🎁 미스터리 박스!</h3>
      <p style={{ textAlign: 'center', color: '#aaa', fontSize: '13px' }}>
        구구단 문제를 맞추면 보상!
      </p>
      <div className="quiz-question">
        {quizData.a} × {quizData.b} = ?
      </div>
      <input
        type="number"
        className="quiz-input"
        placeholder="?"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        autoFocus
      />
      <div style={{ textAlign: 'center' }}>
        <button className="quiz-btn" onClick={handleSubmit}>
          정답 확인!
        </button>
      </div>
    </>
  );
}

// 장비 강화 모달 (리니지 스타일)
function EnhanceModal({ gameState, actions }) {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [result, setResult] = useState(null);

  const slots = [
    { key: 'weapon', name: '무기' },
    { key: 'shield', name: '방패' },
    { key: 'armor', name: '갑옷' },
    { key: 'shoes', name: '신발' },
    { key: 'accessory', name: '장신구' },
    { key: 'wings', name: '날개' },
  ];

  const hasScroll = (gameState.inventory.enhanceScroll || 0) > 0;
  const hasBlessedScroll = (gameState.inventory.blessedScroll || 0) > 0;
  const hasCursedScroll = (gameState.inventory.cursedScroll || 0) > 0;

  const getEquipInfo = (slot) => {
    const equip = gameState.equipped[slot];
    if (!equip) return null;
    const itemId = typeof equip === 'string' ? equip : equip.id;
    const enhance = typeof equip === 'object' ? (equip.enhance || 0) : 0;
    const item = ITEMS_DB[itemId];
    return { itemId, enhance, item };
  };

  const handleEnhance = (scrollType = 'normal') => {
    if (!selectedSlot || isEnhancing) return;

    const equipInfo = getEquipInfo(selectedSlot);
    if (!equipInfo) return;

    const { enhance } = equipInfo;
    const cost = getEnhanceCost(enhance);

    // 스크롤 체크
    if (scrollType === 'normal' && !hasScroll) {
      alert('강화 주문서가 필요합니다!');
      return;
    }
    if (scrollType === 'blessed' && !hasBlessedScroll) {
      alert('축복받은 강화 주문서가 필요합니다!');
      return;
    }
    if (scrollType === 'cursed' && !hasCursedScroll) {
      alert('저주받은 강화 주문서가 필요합니다!');
      return;
    }

    // 골드 체크
    if (gameState.gold < cost) {
      alert(`골드가 부족합니다! (필요: ${cost}G)`);
      return;
    }

    // 강화 시작
    setIsEnhancing(true);
    setResult(null);

    // 스크롤 소모
    if (scrollType === 'normal') {
      actions.removeItem('enhanceScroll');
    } else if (scrollType === 'blessed') {
      actions.removeItem('blessedScroll');
    } else if (scrollType === 'cursed') {
      actions.removeItem('cursedScroll');
    }

    // 골드 소모
    actions.removeGold(cost);

    // 성공 확률 계산
    let rate = getEnhanceRate(enhance);
    if (scrollType === 'cursed') rate += 20; // 저주 스크롤 +20%

    // 랜덤 결과
    setTimeout(() => {
      const roll = Math.random() * 100;
      const success = roll < rate;

      if (success) {
        actions.enhanceItem(selectedSlot, true, false);
        setResult({ success: true, message: `✨ +${enhance + 1} 강화 성공!` });
      } else {
        // 실패 처리
        if (scrollType === 'blessed') {
          // 축복 스크롤: 파괴 안됨, 강화 수치 유지
          actions.enhanceItem(selectedSlot, false, false);
          setResult({ success: false, message: '❌ 강화 실패! (장비 보존)' });
        } else if (enhance >= 7 || scrollType === 'cursed') {
          // +7 이상이거나 저주 스크롤: 파괴
          actions.enhanceItem(selectedSlot, false, true);
          setResult({ success: false, message: '💥 강화 실패! 장비 파괴됨!' });
          setSelectedSlot(null);
        } else if (enhance >= 4) {
          // +4~+6: 강화 수치 하락
          actions.enhanceItem(selectedSlot, false, false);
          setResult({ success: false, message: `❌ 강화 실패! +${enhance - 1}로 하락` });
        } else {
          // +3 이하: 실패만
          setResult({ success: false, message: '❌ 강화 실패!' });
        }
      }

      setIsEnhancing(false);
    }, 1500);
  };

  return (
    <>
      <h3>⚒️ 장비 강화</h3>
      <p className="shop-gold">💰 보유: {gameState.gold}G</p>
      <p className="enhance-hint">📜 주문서: {gameState.inventory.enhanceScroll || 0}개 | ✨ 축복: {gameState.inventory.blessedScroll || 0}개</p>

      <div className="enhance-slots">
        {slots.map(slot => {
          const info = getEquipInfo(slot.key);
          if (!info) return (
            <div key={slot.key} className="enhance-slot empty">
              <span className="slot-label">{slot.name}</span>
              <span className="no-item">없음</span>
            </div>
          );

          const { item, enhance } = info;
          const isSelected = selectedSlot === slot.key;
          const rate = getEnhanceRate(enhance);
          const cost = getEnhanceCost(enhance);

          return (
            <div
              key={slot.key}
              className={`enhance-slot ${isSelected ? 'selected' : ''}`}
              onClick={() => !isEnhancing && setSelectedSlot(slot.key)}
            >
              <span className="slot-label">{slot.name}</span>
              <span className="item-info">
                {item.emoji} {item.name}
                {enhance > 0 && <span className="enhance-level">+{enhance}</span>}
              </span>
              {isSelected && (
                <div className="enhance-info">
                  <div>성공률: <span className={rate >= 50 ? 'high' : rate >= 30 ? 'mid' : 'low'}>{rate}%</span></div>
                  <div>비용: {cost}G</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isEnhancing && (
        <div className="enhance-animation">
          <div className="enhance-spinner">⚡</div>
          <p>강화 중...</p>
        </div>
      )}

      {result && (
        <div className={`enhance-result ${result.success ? 'success' : 'fail'}`}>
          {result.message}
        </div>
      )}

      {selectedSlot && !isEnhancing && (
        <div className="enhance-buttons">
          <button
            className="enhance-btn normal"
            onClick={() => handleEnhance('normal')}
            disabled={!hasScroll || gameState.gold < getEnhanceCost(getEquipInfo(selectedSlot)?.enhance || 0)}
          >
            📜 일반 강화
          </button>
          <button
            className="enhance-btn blessed"
            onClick={() => handleEnhance('blessed')}
            disabled={!hasBlessedScroll || gameState.gold < getEnhanceCost(getEquipInfo(selectedSlot)?.enhance || 0)}
          >
            ✨ 축복 강화
          </button>
          <button
            className="enhance-btn cursed"
            onClick={() => handleEnhance('cursed')}
            disabled={!hasCursedScroll || gameState.gold < getEnhanceCost(getEquipInfo(selectedSlot)?.enhance || 0)}
          >
            💀 저주 강화
          </button>
        </div>
      )}
    </>
  );
}

// 장비 판매 모달
function SellModal({ gameState, actions }) {
  const slots = [
    { key: 'weapon', name: '무기' },
    { key: 'shield', name: '방패' },
    { key: 'armor', name: '갑옷' },
    { key: 'shoes', name: '신발' },
    { key: 'accessory', name: '장신구' },
    { key: 'wings', name: '날개' },
  ];

  const getEquipInfo = (slot) => {
    const equip = gameState.equipped[slot];
    if (!equip) return null;
    const itemId = typeof equip === 'string' ? equip : equip.id;
    const enhance = typeof equip === 'object' ? (equip.enhance || 0) : 0;
    const item = ITEMS_DB[itemId];
    // 강화된 장비는 더 비싸게
    const basePrice = getSellPrice(itemId);
    const price = Math.floor(basePrice * (1 + enhance * 0.5));
    return { itemId, enhance, item, price };
  };

  const handleSellEquipped = (slot) => {
    const info = getEquipInfo(slot);
    if (!info) return;

    if (window.confirm(`${info.item.name}${info.enhance > 0 ? ` +${info.enhance}` : ''}을(를) ${info.price}G에 판매하시겠습니까?`)) {
      actions.sellEquipped(slot, info.price);
    }
  };

  return (
    <>
      <h3>💰 장비 판매</h3>
      <p className="shop-gold">💰 보유: {gameState.gold}G</p>

      <div className="sell-list">
        {slots.map(slot => {
          const info = getEquipInfo(slot.key);

          return (
            <div key={slot.key} className="item-row">
              <span className="slot-name-sell">{slot.name}</span>
              {info ? (
                <>
                  <div className="info">
                    <div>
                      {info.item.emoji} {info.item.name}
                      {info.enhance > 0 && <span className="enhance-tag">+{info.enhance}</span>}
                    </div>
                    <div className="desc sell-price">판매가: {info.price}G</div>
                  </div>
                  <button
                    className="sm-btn sell"
                    onClick={() => handleSellEquipped(slot.key)}
                  >
                    판매
                  </button>
                </>
              ) : (
                <span className="no-equip">없음</span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

export default Modal;
