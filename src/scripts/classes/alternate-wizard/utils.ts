const VALID_WIZARD_SOURCES = [
  'class:alternate-wizard',
  'feat:scholar-of-abjuration',
  'feat:scholar-of-conjuration',
  'feat:scholar-of-divination',
  'feat:scholar-of-enchantment',
  'feat:scholar-of-evocation',
  'feat:scholar-of-illusion',
  'feat:scholar-of-necromancy',
  'feat:scholar-of-transmutation',
];

export const isValidWizardSource = (source: string): boolean => {
  return VALID_WIZARD_SOURCES.includes(source);
};
