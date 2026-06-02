import { createSlice, current, isFulfilled, isPending, isRejected, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '.';
import {
  moveSlotsReducer,
  refreshSlotsReducer,
  setupInventoryReducer,
  stackSlotsReducer,
  swapSlotsReducer,
} from '../reducers';
import { Inventory, RightTab, State } from '../typings';

const emptyInventory: Inventory = { id: '', type: '', slots: 0, maxWeight: 0, items: [] };

const initialState: State = {
  leftInventory: { ...emptyInventory },
  rightInventory: { ...emptyInventory },
  groundInventory: null,
  backpackInventory: null,
  externalInventory: null,
  activeRightTab: null,
  equippedBackpackSlot: null as number | null,
  equippedPhoneSlot: null as number | null,
  equippedRadioSlot: null as number | null,
  additionalMetadata: new Array(),
  itemAmount: 0,
  shiftPressed: false,
  isBusy: false,
};

export const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    stackSlots: stackSlotsReducer,
    swapSlots: swapSlotsReducer,
    setupInventory: setupInventoryReducer,
    moveSlots: moveSlotsReducer,
    refreshSlots: refreshSlotsReducer,
    setAdditionalMetadata: (state, action: PayloadAction<Array<{ metadata: string; value: string }>>) => {
      const metadata = [];

      for (let i = 0; i < action.payload.length; i++) {
        const entry = action.payload[i];
        if (!state.additionalMetadata.find((el) => el.value === entry.value)) metadata.push(entry);
      }

      state.additionalMetadata = [...state.additionalMetadata, ...metadata];
    },
    setItemAmount: (state, action: PayloadAction<number>) => {
      state.itemAmount = action.payload;
    },
    setShiftPressed: (state, action: PayloadAction<boolean>) => {
      state.shiftPressed = action.payload;
    },
    setContainerWeight: (state, action: PayloadAction<number>) => {
      const container = state.leftInventory.items.find((item) => item.metadata?.container === state.rightInventory.id);

      if (!container) return;

      container.weight = action.payload;
    },
    setEquippedBackpack: (state, action: PayloadAction<number | null>) => {
      state.equippedBackpackSlot = action.payload;
      if (action.payload === null) {
        state.backpackInventory = null;
        if (state.activeRightTab === 'backpack') {
          const ground = state.groundInventory ?? state.externalInventory;
          state.activeRightTab = ground ? 'external' : null;
          state.rightInventory = ground ?? { ...emptyInventory };
        }
      }
    },
    setEquippedPhone: (state, action: PayloadAction<number | null>) => {
      state.equippedPhoneSlot = action.payload;
    },
    setEquippedRadio: (state, action: PayloadAction<number | null>) => {
      state.equippedRadioSlot = action.payload;
    },
    switchRightTab: (state, action: PayloadAction<RightTab>) => {
      const tab = action.payload;
      if (tab === 'backpack' && state.backpackInventory) {
        state.rightInventory = state.backpackInventory;
        state.activeRightTab = 'backpack';
      } else if (tab === 'external') {
        const ground = state.groundInventory ?? state.externalInventory;
        if (ground) {
          state.rightInventory = ground;
          state.activeRightTab = 'external';
        }
      }
    },
    clearRightTabs: (state) => {
      state.groundInventory = null;
      state.backpackInventory = null;
      state.externalInventory = null;
      state.activeRightTab = null;
      state.rightInventory = { ...emptyInventory };
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(isPending, (state) => {
      state.isBusy = true;

      state.history = {
        leftInventory: current(state.leftInventory),
        rightInventory: current(state.rightInventory),
      };
    });
    builder.addMatcher(isFulfilled, (state) => {
      state.isBusy = false;
    });
    builder.addMatcher(isRejected, (state) => {
      if (state.history && state.history.leftInventory && state.history.rightInventory) {
        state.leftInventory = state.history.leftInventory;
        state.rightInventory = state.history.rightInventory;
      }
      state.isBusy = false;
    });
  },
});

export const {
  setAdditionalMetadata,
  setItemAmount,
  setShiftPressed,
  setupInventory,
  swapSlots,
  moveSlots,
  stackSlots,
  refreshSlots,
  setContainerWeight,
  setEquippedBackpack,
  setEquippedPhone,
  setEquippedRadio,
  switchRightTab,
  clearRightTabs,
} = inventorySlice.actions;
export const selectLeftInventory = (state: RootState) => state.inventory.leftInventory;
export const selectRightInventory = (state: RootState) => state.inventory.rightInventory;
export const selectItemAmount = (state: RootState) => state.inventory.itemAmount;
export const selectIsBusy = (state: RootState) => state.inventory.isBusy;

export default inventorySlice.reducer;
