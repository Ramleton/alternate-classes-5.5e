import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { isOceanicSorcerySpell } from './utils.js';

export const pushTargets = async (
  token: Token,
  targets: Set<Token>,
  distance: number,
) => {
  const {
    utils: { actorUtils, tokenUtils },
  } = chrisPremades;
  for (const target of targets) {
    const divisor = Math.max(1, actorUtils.getSize(target.actor!, false) - 2);
    const perDistancePushed = Math.max(5, Math.floor(distance / divisor));
    await tokenUtils.pushToken(token, target, perDistancePushed);
  }
};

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
  const distancePushed =
    workflow['alternate-classes-55e'].sorceryPointsSpent ?? 0;
  await pushTargets(token, workflow.hitTargets as Set<Token>, distancePushed);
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
