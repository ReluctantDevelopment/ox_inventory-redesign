export const getEquipSlotNumbers = (playerSlots: number) => ({
  backpack: playerSlots - 2,
  phone: playerSlots - 1,
  radio: playerSlots,
});

export const isEquipmentSlot = (playerSlots: number, slot: number) => {
  const equip = getEquipSlotNumbers(playerSlots);
  return slot === equip.backpack || slot === equip.phone || slot === equip.radio;
};
