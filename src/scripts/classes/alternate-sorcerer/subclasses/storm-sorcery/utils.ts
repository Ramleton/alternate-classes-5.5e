export const isStormSorcerySpell = (spell: Item<'spell'>): boolean => {
  return ['feat:storm-sorcery-spells', 'feat:stormsoul'].includes(
    spell.system.sourceItem,
  );
};
