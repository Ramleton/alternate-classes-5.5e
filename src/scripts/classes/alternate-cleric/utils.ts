const CLERIC_SOURCES = [
  'class:alternate-cleric',
  'feat:death-domain-spells',
  'feat:arcana-domain-spells',
  'feat:life-domain-spells',
];

export const isValidClericSource = (source: string): boolean => {
  return CLERIC_SOURCES.includes(source);
};
