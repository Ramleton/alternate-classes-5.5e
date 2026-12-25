import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async ({ trigger: { token } }) => {
  const {
    utils: { tokenUtils },
  } = chrisPremades;
  return !!tokenUtils.findNearby(token, 5, 'ally', {
    includeIncapacitated: true,
    includeToken: false,
  }).length;
};

const handle: MetamagicHandler = async ({
  trigger: { token },
  feature,
  workflow,
}) => {
  const {
    utils: { dialogUtils, socketUtils, tokenUtils, workflowUtils },
  } = chrisPremades;
  const nearbyAllies = tokenUtils.findNearby(token, 5, 'ally', {
    includeIncapacitated: true,
    includeToken: false,
  });
  workflow.aborted = true;
  if (nearbyAllies.length === 1) {
    return await workflowUtils.syntheticActivityDataRoll(
      workflow.activity,
      workflow.item,
      nearbyAllies[0].actor!,
      nearbyAllies,
      {
        consumeUsage: false,
        consumeResources: false,
      },
    );
  }
  const userId = socketUtils.firstOwner(workflow.actor, true);
  const selection = await dialogUtils.selectTargetDialog(
    feature.name,
    'Select a willing ally you can touch',
    nearbyAllies,
    {
      userId,
    },
  );
  if (!selection || !selection[0].length) return;
  await workflowUtils.syntheticActivityDataRoll(
    workflow.activity,
    workflow.item,
    selection[0][0].actor!,
    selection[0],
    {
      consumeUsage: false,
      consumeResources: false,
    },
  );
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eImbuedSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
