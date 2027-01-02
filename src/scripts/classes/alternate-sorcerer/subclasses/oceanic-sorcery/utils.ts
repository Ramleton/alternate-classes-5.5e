export const isOceanicSorcerySpell = (spell: Item<'spell'>): boolean => {
  return ['feat:oceanic-sorcery-spells', 'feat:crashing-wave'].includes(
    spell.system.sourceItem,
  );
};
