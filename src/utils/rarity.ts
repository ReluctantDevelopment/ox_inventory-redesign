export type RarityKey = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

const STRING_MAP: Record<string, RarityKey> = {
  common: 'common',
  uncommon: 'uncommon',
  rare: 'rare',
  epic: 'epic',
  legendary: 'legendary',
};

const NUMBER_MAP: Record<number, RarityKey> = {
  1: 'common',
  2: 'uncommon',
  3: 'rare',
  4: 'epic',
  5: 'legendary',
};

export const RARITY_LABELS: Record<RarityKey, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export function getRarity(
  metadata: Record<string, any> | undefined,
  itemRarity?: string | number
): RarityKey | null {
  const raw = metadata?.rarity ?? metadata?.quality ?? itemRarity ?? null;
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'string') return STRING_MAP[raw.toLowerCase()] ?? null;
  if (typeof raw === 'number') return NUMBER_MAP[raw] ?? null;
  return null;
}

export function raritySlotClass(rarity: RarityKey | null): string {
  return rarity ? `slot-rarity-${rarity}` : '';
}

export function rarityBadgeClass(rarity: RarityKey | null): string {
  return rarity ? `tooltip-rarity-badge rarity-badge-${rarity}` : '';
}
