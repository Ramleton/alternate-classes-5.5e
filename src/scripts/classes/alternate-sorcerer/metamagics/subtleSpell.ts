import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const VALID_PROPERTIES = new Set(['vocal', 'somatic']);

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  return workflow.item.system.properties.intersects(VALID_PROPERTIES);
};

const handle: MetamagicHandler = async ({ workflow }) => {
  const spellProperties = workflow.item.system.properties as Set<string>;
  workflow.item.system.properties =
    spellProperties.difference(VALID_PROPERTIES);
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eSubtleSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
