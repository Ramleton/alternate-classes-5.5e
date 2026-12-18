import CPRMacro, {
  MidiActiveEffect,
  MidiMacroFunction,
} from 'chris-premades/macro.js';

const handleDamageReduction: MidiMacroFunction = async ({
  trigger: { entity },
  ditem,
}) => {
  if (!ditem) return;
  const effect = entity as MidiActiveEffect;
  if (!effect) return;
  const currArcaneWardHP = parseInt(effect.name.split(' ')[2]);
  const absorbed = Math.min(currArcaneWardHP, ditem.totalDamage);
  const newArcaneWardHP = currArcaneWardHP - absorbed;

  const {
    utils: { genericUtils, workflowUtils },
  } = chrisPremades;
  await genericUtils.update(effect, {
    name: `Arcane Ward: ${newArcaneWardHP} HP`,
  });
  workflowUtils.modifyDamageAppliedFlat(ditem, -absorbed);
};

const regenWard: MidiMacroFunction = async ({
  trigger: { entity },
  workflow,
}) => {
  if (workflow.item.type !== 'spell') return;
  if (workflow.item.system.school !== 'abj') return;
  const deltas = workflow.chatCard?.system?.deltas?.actor as {
    keyPath: string;
    delta: number;
  }[];
  if (
    !deltas?.some(
      (entry) => entry.keyPath.startsWith('system.spells.') && entry.delta < 0,
    )
  )
    return;
  const {
    utils: { genericUtils },
  } = chrisPremades;
  const effect = entity as MidiActiveEffect;

  const spellLevel = parseInt(
    deltas
      .find((entry) => entry.keyPath.startsWith('system.spells.spell'))!
      .keyPath.charAt(5),
  );
  const hpAmount = parseInt(effect.name.split(' ')[2]) + 2 * spellLevel;
  await genericUtils.update(effect, { name: `Arcane Ward: ${hpAmount} HP` });
};

const macro: CPRMacro = {
  identifier: 'ac55eArcaneWardEffect',
  name: 'Abjurer: Arcane Ward Effect',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'targetDamageRollComplete',
        macro: handleDamageReduction,
        priority: 990,
      },
      {
        pass: 'rollFinished',
        macro: regenWard,
        priority: 100,
      },
    ],
  },
};

export default macro;
