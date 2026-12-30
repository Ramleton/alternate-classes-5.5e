import { SaveActivity } from 'fvtt-types/Activity.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const VALID_ABILITIES = new Set(['str', 'dex']);

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  if (workflow.activity.type !== 'save') return false;
  const saveAbilities = new Set(
    (workflow.activity as SaveActivity).save.ability,
  );
  if (!VALID_ABILITIES.intersection(saveAbilities).size) return false;
  return true;
};

const handle: MetamagicHandler = async ({ workflow }) => {
  if (new Set(workflow.activity.save.ability).has('str'))
    return (workflow.activity.save.ability = new Set(['dex']));
  workflow.activity.save.ability = new Set(['str']);
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eKineticSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 2,
});
