import { SaveActivity } from 'fvtt-types/Activity.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const VALID_ABILITIES = new Set(['int', 'cha']);

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  if (workflow.activity.type !== 'save') return false;
  const saveAbilities = new Set(
    (workflow.activity as SaveActivity).save.ability,
  );
  if (!VALID_ABILITIES.intersection(saveAbilities).size) return false;
  return true;
};

const handle: MetamagicHandler = async ({ workflow }) => {
  if (new Set(workflow.activity.save.ability).has('int'))
    return (workflow.activity.save.ability = new Set(['cha']));
  workflow.activity.save.ability = new Set(['int']);
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eMetamagicSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
