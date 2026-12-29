import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  return workflow.activity.activation.type === 'action';
};

const handle: MetamagicHandler = async ({ workflow }) => {
  workflow.activity.activation.type = 'bonus';
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eQuickenedSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 2,
});
