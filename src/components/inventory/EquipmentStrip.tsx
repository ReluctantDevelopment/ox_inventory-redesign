import React from 'react';
import { useDrop } from 'react-dnd';
import { useAppDispatch, useAppSelector } from '../../store';
import { setEquippedBackpack, setEquippedPhone, setEquippedRadio } from '../../store/inventory';
import { DragSource, SlotWithItem } from '../../typings';
import { fetchNui } from '../../utils/fetchNui';
import { getItemUrl, isSlotWithItem } from '../../helpers';
import { Items } from '../../store/items';
import useNuiEvent from '../../hooks/useNuiEvent';
import { getEquipSlotNumbers } from '../../utils/equipment';

// ── Backpack sizes ────────────────────────────────────────────────────────────

const BACKPACK_SIZES: Record<string, { slots: number; maxWeight: number }> = {
  small_backpack:    { slots: 10, maxWeight: 5000 },
  medium_backpack:   { slots: 20, maxWeight: 12000 },
  large_backpack:    { slots: 30, maxWeight: 20000 },
  military_backpack: { slots: 40, maxWeight: 35000 },
};

const PHONE_ITEMS = new Set(['phone']);
const RADIO_ITEMS = new Set(['radio']);

// ── Icons ─────────────────────────────────────────────────────────────────────

const BackpackIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 2a3 3 0 0 0-3 3v1H5a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-1V5a3 3 0 0 0-3-3H9zm0 2h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1zM6 8h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zm6 2a1 1 0 0 0-1 1v1h-1a1 1 0 0 0 0 2h1v1a1 1 0 0 0 2 0v-1h1a1 1 0 0 0 0-2h-1v-1a1 1 0 0 0-1-1z" />
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v16h10V4H7zm5 13a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
  </svg>
);

const RadioIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 6H8.83L16.41 2H14L5 6.6V7a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3v-9a2 2 0 0 0-3-1.73zm1 12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h15v9zM7.5 9C5.57 9 4 10.57 4 12.5S5.57 16 7.5 16 11 14.43 11 12.5 9.43 9 7.5 9zm0 5C6.67 14 6 13.33 6 12.5S6.67 11 7.5 11s1.5.67 1.5 1.5S8.33 14 7.5 14zm9.5-3h-4v2h4v-2z" />
  </svg>
);

// ── Generic utility slot (phone / radio) ─────────────────────────────────────

interface UtilitySlotProps {
  label: string;
  validItems: Set<string>;
  equippedSlot: number | null;
  equipEvent: string;
  unequipEvent: string;
  nuiSetAction: string;
  onSet: (slot: number | null) => void;
  icon: React.ReactNode;
}

const UtilitySlot: React.FC<UtilitySlotProps> = ({
  label,
  validItems,
  equippedSlot,
  equipEvent,
  unequipEvent,
  onSet,
  icon,
}) => {
  const leftInventory = useAppSelector((s) => s.inventory.leftInventory);

  const equipSlots = getEquipSlotNumbers(leftInventory.slots);
  const slotForType =
    label === 'Phone' ? equipSlots.phone : label === 'Radio' ? equipSlots.radio : equipSlots.backpack;

  const equippedItem = (leftInventory.items.find(
    (s) => s.slot === slotForType && isSlotWithItem(s)
  ) as SlotWithItem | undefined);

  const [{ isOver, canDrop }, drop] = useDrop<DragSource, void, { isOver: boolean; canDrop: boolean }>(
    () => ({
      accept: 'SLOT',
      collect: (m) => ({ isOver: m.isOver(), canDrop: m.canDrop() }),
      canDrop: (source) => source.inventory === 'player' && validItems.has(source.item.name),
      drop: (source) => { fetchNui(equipEvent, { slot: source.item.slot }); },
    }),
    []
  );

  const handleUnequip = () => {
    fetchNui(unequipEvent, {}).then(() => onSet(null));
  };

  return (
    <div className="eq-utility-item">
      <div
        ref={drop}
        className={[
          'eq-utility-slot',
          isOver && canDrop ? 'eq-slot-over' : '',
          equippedItem ? 'equipped' : '',
        ].filter(Boolean).join(' ')}
        style={{
          backgroundImage: equippedItem && isSlotWithItem(equippedItem)
            ? `url(${getItemUrl(equippedItem)})`
            : 'none',
        }}
      >
        {!equippedItem && (
          <div className="eq-utility-icon">{icon}</div>
        )}
        {equippedItem && (
          <button className="equipment-unequip-btn" onClick={handleUnequip} title={`Unequip ${label}`}>
            ×
          </button>
        )}
      </div>
      <span className="eq-utility-label">{label}</span>
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────

const EquipmentStrip: React.FC = () => {
  const dispatch = useAppDispatch();
  const leftInventory = useAppSelector((s) => s.inventory.leftInventory);
  const equippedBackpackSlot = useAppSelector((s) => s.inventory.equippedBackpackSlot);
  const equippedPhoneSlot    = useAppSelector((s) => s.inventory.equippedPhoneSlot);
  const equippedRadioSlot    = useAppSelector((s) => s.inventory.equippedRadioSlot);

  useNuiEvent<{ slot: number } | false>('setEquippedBackpack', (data) => {
    dispatch(setEquippedBackpack(data ? data.slot : null));
  });
  useNuiEvent<{ slot: number } | false>('setEquippedPhone', (data) => {
    dispatch(setEquippedPhone(data ? data.slot : null));
  });
  useNuiEvent<{ slot: number } | false>('setEquippedRadio', (data) => {
    dispatch(setEquippedRadio(data ? data.slot : null));
  });

  const equipSlots = getEquipSlotNumbers(leftInventory.slots);
  const equippedItem = leftInventory.items.find(
    (s) => s.slot === equipSlots.backpack && isSlotWithItem(s)
  ) as SlotWithItem | undefined;

  const [{ isOver, canDrop }, drop] = useDrop<DragSource, void, { isOver: boolean; canDrop: boolean }>(
    () => ({
      accept: 'SLOT',
      collect: (m) => ({ isOver: m.isOver(), canDrop: m.canDrop() }),
      canDrop: (source) => source.inventory === 'player' && source.item.name in BACKPACK_SIZES,
      drop: (source) => { fetchNui('equipBackpack', { slot: source.item.slot }); },
    }),
    []
  );

  const handleUnequip = () => fetchNui('unequipBackpack', {});

  const itemData = equippedItem ? Items[equippedItem.name] : undefined;
  const bpSize   = equippedItem ? BACKPACK_SIZES[equippedItem.name] : undefined;

  return (
    <div className="equipment-strip">
      <div className="inventory-panel-header">
        <div className="panel-header-icon"><BackpackIcon /></div>
        <div className="panel-header-info">
          <p className="panel-title">Equipment</p>
          <p className="panel-subtitle">Drag items to equip them</p>
        </div>
      </div>

      {/* All three slots on one horizontal row */}
      <div className="equipment-slots-row">
        {/* Backpack slot */}
        <div className="eq-utility-item">
          <div
            ref={drop}
            className={[
              'equipment-backpack-slot',
              isOver && canDrop ? 'equipment-slot-over' : '',
              equippedItem ? 'equipped' : '',
            ].filter(Boolean).join(' ')}
            style={{
              backgroundImage: equippedItem && isSlotWithItem(equippedItem)
                ? `url(${getItemUrl(equippedItem)})`
                : 'none',
            }}
          >
            {!equippedItem && (
              isOver && canDrop
                ? <span className="equipment-slot-hint">Drop</span>
                : <div className="eq-utility-icon"><BackpackIcon /></div>
            )}
            {equippedItem && (
              <button className="equipment-unequip-btn" onClick={handleUnequip} title="Unequip backpack">×</button>
            )}
          </div>
          <span className="eq-utility-label">Backpack</span>
        </div>

        <UtilitySlot
          label="Phone"
          validItems={PHONE_ITEMS}
          equippedSlot={equippedPhoneSlot}
          equipEvent="equipPhone"
          unequipEvent="unequipPhone"
          nuiSetAction="setEquippedPhone"
          onSet={(s) => dispatch(setEquippedPhone(s))}
          icon={<PhoneIcon />}
        />
        <UtilitySlot
          label="Radio"
          validItems={RADIO_ITEMS}
          equippedSlot={equippedRadioSlot}
          equipEvent="equipRadio"
          unequipEvent="unequipRadio"
          nuiSetAction="setEquippedRadio"
          onSet={(s) => dispatch(setEquippedRadio(s))}
          icon={<RadioIcon />}
        />
      </div>

      {equippedItem && bpSize && (
        <div className="equipment-bp-compact">
          <div className="equipment-bp-details">
            <span className="equipment-backpack-name">{itemData?.label || equippedItem.name}</span>
            <span className="equipment-backpack-stats">{bpSize.slots} slots · {bpSize.maxWeight / 1000}kg cap</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default EquipmentStrip;
