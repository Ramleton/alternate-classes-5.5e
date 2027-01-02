export const isFlameSorcerySpell = (spell: Item<'spell'>): boolean => {
  return ['feat:flame-sorcery-spells', 'feat:emberheart'].includes(
    spell.system.sourceItem,
  );
};
