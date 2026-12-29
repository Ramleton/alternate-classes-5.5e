import { DamageType } from 'types/damage.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const VALID_DAMAGE_TYPES = new Set<DamageType>([
  'acid',
  'cold',
  'fire',
  'lightning',
  'poison',
  'thunder',
]);

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  return VALID_DAMAGE_TYPES.intersects(workflow.activity.damage.parts[0].types);
};

const handle: MetamagicHandler = async ({ feature, workflow }) => {
  const otherDamageTypes = VALID_DAMAGE_TYPES.difference(
    workflow.activity.damage.parts[0].types,
  );
  const {
    utils: { dialogUtils, socketUtils },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(workflow.actor, true);
  const selection = await dialogUtils.buttonDialog(
    feature.name,
    'Select a new Damage Type',
    [...otherDamageTypes.map((t) => [t.capitalize(), t] as [string, string])],
    { userId },
  );
  if (!selection) return;
  workflow.activity.damage.parts[0].types = new Set([selection]);
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55ePrismaticSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
