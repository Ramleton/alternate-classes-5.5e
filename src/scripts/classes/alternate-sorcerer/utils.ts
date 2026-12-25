const SORCERER_SOURCE_ITEMS = new Set<string>(['class:alternate-sorcerer']);

export const isSorcererSpell = (item: Item<'spell'>): boolean => {
  if (item.type !== 'spell') return false;
  if (!SORCERER_SOURCE_ITEMS.has(item.system.sourceItem)) return false;
  return true;
};

const getSorceryFeature = (actor: Actor5e): Item<'feat'> | undefined => {
  const {
    utils: { itemUtils },
  } = chrisPremades;
  const sorceryPoints = itemUtils.getItemByIdentifier(actor, 'ac55eSorcery') as
    Item<'feat'> | undefined;
  return sorceryPoints;
};

export const getSorceryPoints = (actor: Actor5e): number => {
  return getSorceryFeature(actor)?.system?.uses?.value ?? 0;
};

export const spendSorceryPoints = async (actor: Actor5e, uses: number) => {
  const sorcery = getSorceryFeature(actor);
  if (!sorcery) return;
  const {
    utils: { genericUtils },
  } = chrisPremades;
  await genericUtils.update(sorcery, {
    'system.uses.spent': sorcery.system.uses!.spent + uses,
  });
};
