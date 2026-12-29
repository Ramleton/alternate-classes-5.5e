import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  const target = workflow.targets.first()!;
  return workflow.attackRoll!.total! < target.actor!.system.attributes.ac.value;
};

const handle: MetamagicHandler = async ({ workflow }) => {
  await workflow.setAttackRoll(await workflow.attackRoll!.reroll());
};

addMetamagicHandler({
  pass: 'postAttackRoll',
  cprIdentifier: 'ac55eSeekingSpell',
  exclusive: false,
  preCheck,
  handle,
  cost: 2,
});
