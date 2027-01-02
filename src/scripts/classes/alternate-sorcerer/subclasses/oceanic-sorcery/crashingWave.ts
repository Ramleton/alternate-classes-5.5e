import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { isOceanicSorcerySpell } from './utils.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
  ditem,
}) => {
  if (workflow.item.type !== 'spell') return;
  if (ditem!.newHP === ditem!.oldHP && ditem!.newTempHP === ditem!.oldTempHP)
    return;
  const spell = entity as Item<'spell'>;
  if (!isOceanicSorcerySpell(spell)) return;
  const {
    utils: { actorUtils, tokenUtils },
  } = chrisPremades;
  const distancePushed =
    workflow['alternate-classes-55e'].sorceryPointsSpent ?? 0;
  for (const target of workflow.hitTargets as Set<Token>) {
    const divisor = Math.max(1, actorUtils.getSize(target.actor!, false) - 2);
    const perDistancePushed = Math.max(5, Math.floor(distancePushed / divisor));
    await tokenUtils.pushToken(token, target, perDistancePushed);
  }
};

const macro: CPRMacro = {
  identifier: 'ac55eCrashingWave',
  name: 'Oceanic Sorcery: Crashing Wave',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'applyDamage',
        macro: handle,
        priority: 0,
      },
    ],
  },
};

export default macro;
