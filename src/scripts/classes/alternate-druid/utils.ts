const VALID_DRUID_SOURCES = [
  'class:alternate-druid',
  'feat:decay-spells',
  'feat:terrain-spells',
];

export const isValidDruidSource = (source: string): boolean => {
  return VALID_DRUID_SOURCES.includes(source);
};
