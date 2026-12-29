import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  if (workflow.targets.size !== 1) return false;
  const { range, target } = workflow.activity;
  if (range.units === 'self' || target.template?.type) return false;
  return Number(target.affects.count) === 1;
};

const handle: MetamagicHandler = async ({ workflow, feature }) => {
  const {
    utils: { dialogUtils, genericUtils, socketUtils, tokenUtils },
  } = chrisPremades;
  const { units, value } = workflow.activity.range;
  const range = units === 'touch' ? 5 : Number(value);

  const candidates = tokenUtils
    .findNearby(workflow.token!, range, 'any', {
      includeIncapacitated: true,
      includeToken: true,
    })
    .filter((token) => !workflow.targets.has(token));
  if (!candidates.length) {
    genericUtils.notify('No other targets within range.', 'info');
    return false;
  }

  const result = await dialogUtils.selectTargetDialog(
    feature.name,
    'Choose a second target for the spell',
    candidates,
    {
      skipDeadAndUnconscious: false,
      userId: socketUtils.firstOwner(feature.actor!, true),
    },
  );
  const second = (Array.isArray(result) ? result[0] : result) as
    Token | undefined;
  if (!second) return false;

  workflow.targets.add(second);
  return true;
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eTwinnedSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: ({ workflow }) => Math.max(1, workflow.castData?.castLevel ?? 0),
});
