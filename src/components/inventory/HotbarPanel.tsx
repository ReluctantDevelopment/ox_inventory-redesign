import React from 'react';
import { useAppSelector } from '../../store';
import { selectLeftInventory } from '../../store/inventory';
import InventorySlot from './InventorySlot';

const HotbarPanel: React.FC = () => {
  const inventory = useAppSelector(selectLeftInventory);
  const hotbarItems = inventory.items.slice(0, 5);

  return (
    <div className="hotbar-panel">
      <div className="inventory-panel-header">
        <div className="panel-header-icon">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 3a1 1 0 0 1 1 1v4.586l.293-.293a1 1 0 0 1 1.414 1.414L9 12.414V19a3 3 0 0 0 6 0v-7a1 1 0 0 1 2 0v7a5 5 0 0 1-10 0v-6.586L5.707 9.707A1 1 0 0 1 4.293 8.293l3-3A1 1 0 0 1 8 5H4a1 1 0 0 1 0-2h5zm6 0h2a1 1 0 0 1 0 2h-2a1 1 0 0 1 0-2z" />
          </svg>
        </div>
        <div className="panel-header-info">
          <p className="panel-title">Hotbar</p>
          <p className="panel-subtitle">Quickly equip your items</p>
        </div>
      </div>

      <div className="hotbar-slots">
        {hotbarItems.map((item) => (
          <InventorySlot
            key={`hotbar-panel-${item.slot}`}
            item={item}
            inventoryType={inventory.type}
            inventoryGroups={inventory.groups}
            inventoryId={inventory.id}
          />
        ))}
      </div>
    </div>
  );
};

export default HotbarPanel;
