import { runActivity } from 'automation/utils.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  return ['attack', 'save', 'damage'].includes(workflow.activity.type);
};

const handle: MetamagicHandler = async ({ feature, trigger: { token } }) => {
  const {
    utils: { dialogUtils, socketUtils, tokenUtils },
  } = chrisPremades;
  const nearbyTokens = tokenUtils.findNearby(token, 360, 'ally', {
    includeIncapacitated: true,
    includeToken: true,
  });
  const userId = socketUtils.firstOwner(feature.actor!, true);
  const selectedTargets = await dialogUtils.selectTargetDialog(
    feature.name,
    'Select creatures that are immune to the effects of your spell',
    nearbyTokens,
    {
      type: 'multiple',
      maxAmount: feature.actor!.system.abilities.cha.mod,
      skipDeadAndUnconscious: false,
      minAmount: 1,
      userId,
    },
  );
  if (!selectedTargets || !selectedTargets[0].length) return;
  await runActivity(feature, 'use', selectedTargets[0]);
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eCarefulSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
