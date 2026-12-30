import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const VALID_DURATIONS = new Set(['minute', 'hour']);

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  return VALID_DURATIONS.has(
    (workflow.item as Item<'spell'>).system.duration.units,
  );
};

const handle: MetamagicHandler = async ({ workflow }) => {
  const duration = (workflow.item as Item<'spell'>).system.duration;
  let newDurationValue = (duration.value *= 2);
  if (duration.units === 'hour')
    newDurationValue = Math.max(24, newDurationValue);
  (workflow.item as Item<'spell'>).system.duration.value = newDurationValue;
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eExtendedSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
