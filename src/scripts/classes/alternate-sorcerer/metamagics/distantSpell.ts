import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  if (workflow.item.system.range?.units === 'touch') return true;
  if (((workflow.item as Item<'spell'>).system.range?.value ?? 0) < 5)
    return false;
  return true;
};

const handle: MetamagicHandler = async ({ workflow }) => {
  if ((workflow.item as Item<'spell'>).system.range.units === 'touch') {
    (workflow.item as Item<'spell'>).system.range.units = 'feet';
    return ((workflow.item as Item<'spell'>).system.range.value = 30);
  }
  return ((workflow.item as Item<'spell'>).system.range.value =
    2 * (workflow.item as Item<'spell'>).system.range.value!);
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eDistantSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
