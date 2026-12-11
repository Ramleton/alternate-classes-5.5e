export const isBladeExploit = (feat: Item<'feat'>) =>
  feat?.system?.advancementRootItem?.system?.identifier === 'blade';
