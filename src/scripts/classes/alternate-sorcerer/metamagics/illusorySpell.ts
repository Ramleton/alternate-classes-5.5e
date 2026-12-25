import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async () => {
  return true;
};

const handle: MetamagicHandler = async () => {
  return;
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eIllusorySpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
