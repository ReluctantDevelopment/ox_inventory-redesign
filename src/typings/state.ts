import { Inventory } from './inventory';
import { Slot } from './slot';

export type RightTab = 'backpack' | 'external';

export type State = {
  leftInventory: Inventory;
  rightInventory: Inventory;
  groundInventory: Inventory | null;
  backpackInventory: Inventory | null;
  externalInventory: Inventory | null;
  activeRightTab: RightTab | null;
  equippedBackpackSlot: number | null;
  equippedPhoneSlot: number | null;
  equippedRadioSlot: number | null;
  itemAmount: number;
  shiftPressed: boolean;
  isBusy: boolean;
  additionalMetadata: Array<{ metadata: string; value: string }>;
  history?: {
    leftInventory: Inventory;
    rightInventory: Inventory;
  };
};
