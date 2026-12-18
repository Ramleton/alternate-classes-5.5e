const CLERIC_SOURCES = [
  'class:alternate-cleric',
  'feat:death-domain-spells',
  'feat:arcana-domain-spells',
  'feat:life-domain-spells',
];

export const isValidClericSource = (source: string): boolean => {
  return CLERIC_SOURCES.includes(source);
};

const getChannelDivinity = (actor: Actor5e): Item<'feat'> | undefined => {
  const {
    utils: { itemUtils },
  } = chrisPremades;
  return itemUtils.getItemByIdentifier(actor, 'ac55eChannelDivinity') as
    Item<'feat'> | undefined;
};

export const getRemainingChannelDivinity = (actor: Actor5e): number => {
  const channelDivinity = getChannelDivinity(actor);
  return channelDivinity?.system?.uses?.value ?? 0;
};

export const spendChannelDivinity = async (actor: Actor5e, uses: number) => {
  const {
    utils: { genericUtils },
  } = chrisPremades;
  const channelDivinity = getChannelDivinity(actor);
  if (!channelDivinity) return;
  await genericUtils.update(channelDivinity, {
    'system.uses.spent': channelDivinity.system.uses!.spent + uses,
  });
};
