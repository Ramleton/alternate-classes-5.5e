import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { SaveActivity } from 'fvtt-types/Activity.js';
import { DamageType } from 'types/damage.js';
import { getSorceryPoints } from '../../utils.js';
import { pushTargets } from './crashingWave.js';

const affectedDamageTypes = new Set<DamageType>([
  'bludgeoning',
  'piercing',
  'slashing',
]);

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
  ditem,
}) => {
  if (workflow.activity.type !== 'attack') return;
  const damageTypes = new Set<DamageType>(
    ditem?.damageDetail.map((d) => d.type),
  );
  if (!affectedDamageTypes.intersects(damageTypes)) return;
  const feat = entity as Item<'feat'>;
  if (!feat.system.uses!.value && getSorceryPoints(feat.actor!) < 2) return;
  const {
    utils: { dialogUtils, socketUtils },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(token, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    'Use Oceanic Resilience to gain resistance?',
    { userId },
  );
  if (!selection) return;
  await runActivity(feat, 'use', [token]);
};

const handlePrimordialDeluge: MidiMacroFunction = async ({
  trigger: { token },
  workflow,
  ditem,
}) => {
  if (ditem!.newHP === ditem!.oldHP && ditem!.newTempHP === ditem!.oldTempHP)
    return;
  const activity = workflow.activity as SaveActivity;
  const sorceryPointsSpent =
    Number.parseInt(activity.consumption.targets?.[0]?.value) ?? 0;
  await pushTargets(
    token,
    workflow.hitTargets as Set<Token>,
    5 * sorceryPointsSpent,
  );
};

const macro: CPRMacro = {
  identifier: 'ac55eOceanicResilience',
  name: 'Oceanic Sorcery: Oceanic Resilience',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'targetDamageRollComplete',
        macro: handle,
        priority: 0,
      },
    ],
    item: [
      {
        pass: 'applyDamage',
        macro: handlePrimordialDeluge,
        priority: 0,
        activities: ['save'],
      },
    ],
  },
};

export default macro;
