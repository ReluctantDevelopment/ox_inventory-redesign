import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Inventory, Slot } from '../../typings';
import WeightBar from '../utils/WeightBar';
import InventorySlot from './InventorySlot';
import { getTotalWeight, isSlotWithItem } from '../../helpers';
import { useAppSelector } from '../../store';
import { useIntersection } from '../../hooks/useIntersection';
import { Items } from '../../store/items';
import { isEquipmentSlot } from '../../utils/equipment';

const PAGE_SIZE = 30;

type SortMode = 'default' | 'name' | 'count' | 'weight';

const SORT_LABELS: Record<SortMode, string> = {
  default: 'Sort',
  name: 'A–Z',
  count: 'Qty',
  weight: 'Wt',
};

const SORT_CYCLE: SortMode[] = ['default', 'name', 'count', 'weight'];

// ── Panel icons ──────────────────────────────────────────────
const PlayerIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2a5 5 0 1 1 0 10A5 5 0 0 1 12 2zm0 12c5.33 0 8 2.67 8 4v2H4v-2c0-1.33 2.67-4 8-4z" />
  </svg>
);

const ContainerIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M21 8.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5l9-5 9 5zM12 5.236 5 9.19V19h14V9.19L12 5.236zM9 11h6v2H9v-2z" />
  </svg>
);

const ShopIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 2h16a1 1 0 0 1 .894 1.447l-2 4A1 1 0 0 1 18 8H6a1 1 0 0 1-.894-.553l-2-4A1 1 0 0 1 4 2zm1.382 2L7 7h10l1.618-3H5.382zM6 9h12l1 11H5L6 9zm2.1 2-.7 7h9.2l-.7-7H8.1z" />
  </svg>
);

const CraftIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.5 2.1L11 6.6l1.5 4.9-4.9-1.5L3.1 14.5l1.5 4.9L0 24l4.6-4.6 4.9 1.5-4.5-4.5L9.6 12l4.9 1.5L19 9l-1.5-4.9L22.1 0l-4.6 4.6-2-2.5zm5 17.4l-1.5-4.9L23.9 10l-4.6 4.6-4.9-1.5 4.5 4.5-4.6 4.6 4.9-1.5 4.6 4.6-4.3-4.3z" />
  </svg>
);

const PANEL_META: Record<string, { subtitle: string; icon: React.ReactElement }> = {
  player:    { subtitle: 'The items on your character',   icon: <PlayerIcon /> },
  newdrop:   { subtitle: 'Items on the ground',           icon: <ContainerIcon /> },
  container: { subtitle: 'Drop and pickup items',         icon: <ContainerIcon /> },
  shop:      { subtitle: 'Browse available items',        icon: <ShopIcon /> },
  crafting:  { subtitle: 'Craft new items',               icon: <CraftIcon /> },
};

const InventoryGrid: React.FC<{ inventory: Inventory }> = ({ inventory }) => {
  const weight = useMemo(
    () => (inventory.maxWeight !== undefined ? Math.floor(getTotalWeight(inventory.items) * 1000) / 1000 : 0),
    [inventory.maxWeight, inventory.items]
  );
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const containerRef = useRef<HTMLDivElement>(null);
  const { ref, entry } = useIntersection({ threshold: 0.5 });
  const isBusy = useAppSelector((state) => state.inventory.isBusy);

  const meta = PANEL_META[inventory.type] ?? PANEL_META.container;

  useEffect(() => {
    if (entry && entry.isIntersecting) setPage((prev) => ++prev);
  }, [entry]);

  useEffect(() => {
    setPage(0);
    if (containerRef.current) containerRef.current.scrollTop = 0;
  }, [search, sortMode]);

  // Slots 1-5 = hotbar; last 3 slots = equipment (backpack / phone / radio).
  const baseItems = useMemo(() => {
    if (inventory.type !== 'player') return inventory.items;

    return inventory.items.filter(
      (s) => s.slot > 5 && !isEquipmentSlot(inventory.slots, s.slot)
    );
  }, [inventory.type, inventory.items, inventory.slots]);

  const filteredItems = useMemo((): Slot[] => {
    const isSearching = search.trim() !== '';
    const isSorting = sortMode !== 'default';

    if (!isSearching && !isSorting) return baseItems;

    const filled = baseItems.filter((s) => isSlotWithItem(s));
    const empty = baseItems.filter((s) => !isSlotWithItem(s));

    let result: Slot[] = [...filled];

    if (isSearching) {
      const q = search.toLowerCase();
      result = result.filter((slot) => {
        if (!isSlotWithItem(slot)) return false;
        const label = (slot.metadata?.label || Items[slot.name]?.label || slot.name).toLowerCase();
        return label.includes(q) || slot.name.toLowerCase().includes(q);
      });
    }

    if (isSorting) {
      result = result.sort((a, b) => {
        if (!isSlotWithItem(a)) return 1;
        if (!isSlotWithItem(b)) return -1;
        if (sortMode === 'name') {
          const la = a.metadata?.label || Items[a.name]?.label || a.name;
          const lb = b.metadata?.label || Items[b.name]?.label || b.name;
          return la.localeCompare(lb);
        }
        if (sortMode === 'count') return (b.count || 0) - (a.count || 0);
        if (sortMode === 'weight') return (b.weight || 0) - (a.weight || 0);
        return 0;
      });
    }

    if (!isSearching) result = [...result, ...empty];

    return result;
  }, [inventory.items, search, sortMode]);

  const cycleSort = () => {
    setSortMode((prev) => {
      const idx = SORT_CYCLE.indexOf(prev);
      return SORT_CYCLE[(idx + 1) % SORT_CYCLE.length];
    });
  };

  const weightPercent = inventory.maxWeight ? (weight / inventory.maxWeight) * 100 : 0;

  return (
    <div className="inventory-grid-wrapper" style={{ pointerEvents: isBusy ? 'none' : 'auto' }}>
      {/* Bold panel header */}
      <div className="inventory-panel-header">
        <div className="panel-header-icon">{meta.icon}</div>
        <div className="panel-header-info">
          <p className="panel-title">{inventory.label}</p>
          <p className="panel-subtitle">{meta.subtitle}</p>
        </div>
        {inventory.maxWeight && (
          <div className="panel-header-weight">
            <p className="panel-weight-label">
              {weight / 1000} / {inventory.maxWeight / 1000}kg
            </p>
            <div className="panel-weight-bar-wrap">
              <WeightBar percent={weightPercent} />
            </div>
          </div>
        )}
      </div>

      {/* Search + sort */}
      <div className="inventory-grid-search">
        <input
          className="inventory-search-input"
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className={`inventory-sort-btn${sortMode !== 'default' ? ' active' : ''}`}
          onClick={cycleSort}
        >
          {SORT_LABELS[sortMode]}
        </button>
      </div>

      {/* Slot grid */}
      <div className="inventory-grid-container" ref={containerRef}>
        {filteredItems.slice(0, (page + 1) * PAGE_SIZE).map((item, index) => (
          <InventorySlot
            key={`${inventory.type}-${inventory.id}-${item.slot}`}
            item={item}
            ref={index === (page + 1) * PAGE_SIZE - 1 ? ref : null}
            inventoryType={inventory.type}
            inventoryGroups={inventory.groups}
            inventoryId={inventory.id}
          />
        ))}
      </div>
    </div>
  );
};

export default InventoryGrid;
