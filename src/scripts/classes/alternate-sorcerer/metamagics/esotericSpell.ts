import { DamageType } from 'types/damage.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const VALID_DAMAGE_TYPES = new Set<DamageType>([
  'force',
  'necrotic',
  'psychic',
  'radiant',
]);

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  if (!workflow.activity.damage) return false;
  const damageTypes = new Set<DamageType>(
    workflow.activity.damage.parts[0].types,
  );
  if (!VALID_DAMAGE_TYPES.intersection(damageTypes).size) return false;
  return true;
};

const handle: MetamagicHandler = async ({ feature, workflow }) => {
  const {
    utils: { dialogUtils, socketUtils },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(workflow.actor, true);
  const damageTypes = new Set<DamageType>(
    workflow.activity.damage.parts[0].types,
  );
  const damageTypeOptions = [
    ...VALID_DAMAGE_TYPES.difference(damageTypes).map((t) => [
      t.capitalize(),
      t,
    ]),
  ] as [string, string][];
  const selectedDamageType = await dialogUtils.buttonDialog(
    feature.name,
    "Select a Damage Type to replace your Spell's usual Damage Type",
    damageTypeOptions,
    { userId },
  );
  if (!selectedDamageType) return false;
  workflow.activity.damage.parts[0].types = new Set<DamageType>([
    selectedDamageType as DamageType,
  ]);
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eEsotericSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
