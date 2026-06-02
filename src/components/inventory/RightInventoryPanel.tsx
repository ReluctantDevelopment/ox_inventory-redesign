import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { switchRightTab } from '../../store/inventory';
import { fetchNui } from '../../utils/fetchNui';
import RightInventory from './RightInventory';

const RightInventoryPanel: React.FC = () => {
  const dispatch = useAppDispatch();
  const rightInventory = useAppSelector((s) => s.inventory.rightInventory);
  const groundInventory = useAppSelector((s) => s.inventory.groundInventory);
  const backpackInventory = useAppSelector((s) => s.inventory.backpackInventory);
  const equippedBackpackSlot = useAppSelector((s) => s.inventory.equippedBackpackSlot);
  const activeTab = useAppSelector((s) => s.inventory.activeRightTab);

  const hasRight = rightInventory.slots > 0;
  const showTabs = equippedBackpackSlot != null && groundInventory != null;

  const switchToGround = () => dispatch(switchRightTab('external'));

  const switchToBackpack = () => {
    if (backpackInventory) {
      dispatch(switchRightTab('backpack'));
      return;
    }
    fetchNui('openEquippedBackpack');
  };

  if (!hasRight) return null;

  return (
    <div className={`right-inventory-panel${showTabs ? ' has-tabs' : ''}`}>
      {showTabs && (
        <div className="right-inventory-tabs">
          <button
            type="button"
            className={`right-tab-btn${activeTab === 'external' ? ' active' : ''}`}
            onClick={switchToGround}
          >
            Ground
          </button>
          <button
            type="button"
            className={`right-tab-btn${activeTab === 'backpack' ? ' active' : ''}`}
            onClick={switchToBackpack}
          >
            Backpack
          </button>
        </div>
      )}
      <RightInventory />
    </div>
  );
};

export default RightInventoryPanel;
