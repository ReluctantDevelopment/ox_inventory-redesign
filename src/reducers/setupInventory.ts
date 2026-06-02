import { CaseReducer, PayloadAction } from '@reduxjs/toolkit';
import { getItemData, itemDurability } from '../helpers';
import { Items } from '../store/items';
import { Inventory, State } from '../typings';

const processInventory = (inv: Inventory, curTime: number): Inventory => ({
  ...inv,
  items: Array.from(Array(inv.slots), (_, index) => {
    const item = Object.values(inv.items).find((item) => item?.slot === index + 1) || { slot: index + 1 };
    if (!item.name) return item;
    if (typeof Items[item.name] === 'undefined') getItemData(item.name);
    item.durability = itemDurability(item.metadata, curTime);
    return item;
  }),
});

const withGroundLabel = (inv: Inventory): Inventory => ({
  ...inv,
  label: inv.label || 'Ground',
});

export const setupInventoryReducer: CaseReducer<
  State,
  PayloadAction<{
    leftInventory?: Inventory;
    rightInventory?: Inventory;
    groundInventory?: Inventory;
  }>
> = (state, action) => {
  const { leftInventory, rightInventory, groundInventory: groundPayload } = action.payload;
  const curTime = Math.floor(Date.now() / 1000);

  if (leftInventory) state.leftInventory = processInventory(leftInventory, curTime);

  if (groundPayload?.slots) {
    const ground = withGroundLabel(processInventory(groundPayload, curTime));
    state.groundInventory = ground;
    if (!rightInventory || rightInventory.type === 'newdrop') {
      state.externalInventory = ground;
    }
    if (!rightInventory) {
      state.rightInventory = ground;
      state.activeRightTab = 'external';
    }
  }

  if (rightInventory) {
    const processed = processInventory(rightInventory, curTime);

    if (!processed.slots) {
      state.rightInventory = processed;
      state.activeRightTab = null;
      return;
    }

    const eqSlot = state.equippedBackpackSlot;
    let isBackpack = false;

    if (eqSlot != null && processed.type === 'container') {
      const eqItem = state.leftInventory.items.find((i) => i.slot === eqSlot);
      isBackpack = eqItem?.metadata?.container === processed.id;
    }

    if (processed.type === 'newdrop') {
      const ground = withGroundLabel(processed);
      state.groundInventory = ground;
      state.externalInventory = ground;
      state.rightInventory = ground;
      state.activeRightTab = 'external';
    } else if (isBackpack) {
      state.backpackInventory = processed;
      state.rightInventory = processed;
      state.activeRightTab = 'backpack';
    } else {
      state.externalInventory = processed;
      state.rightInventory = processed;
      state.activeRightTab = 'external';
    }
  }

  state.shiftPressed = false;
  state.isBusy = false;
};
