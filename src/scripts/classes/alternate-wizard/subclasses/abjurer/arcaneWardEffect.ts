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
  if (!currArcaneWardHP) return;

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
      .keyPath.split('.')[2]
      .charAt(5),
  );
  const hpAmount = parseInt(effect.name.split(' ')[2]) + 2 * spellLevel;
  await genericUtils.update(effect, { name: `Arcane Ward: ${hpAmount} HP` });
};

const projectedDamageReduction: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
  ditem,
}) => {
  if (!ditem) return;
  const target = workflow.hitTargets.first() as Token;
  if (!target) return;
  if (target.document.disposition !== CONST.TOKEN_DISPOSITIONS.FRIENDLY) return;
  const {
    utils: { actorUtils, genericUtils, tokenUtils, workflowUtils },
  } = chrisPremades;
  if (tokenUtils.getDistance(token, target) > 30) return;
  if (!tokenUtils.canSee(token, target)) return;
  const effect = entity as MidiActiveEffect;
  if (!effect) return;
  if (actorUtils.hasUsedReaction(token.actor!)) return;
  if (token.actor!.classes['alternate-wizard'].system.levels < 6) return;

  const currArcaneWardHP = parseInt(effect.name.split(' ')[2]);
  if (!currArcaneWardHP) return;
  const absorbed = Math.min(currArcaneWardHP, ditem.totalDamage);
  const newArcaneWardHP = currArcaneWardHP - absorbed;

  await genericUtils.update(effect, {
    name: `Arcane Ward: ${newArcaneWardHP} HP`,
  });
  workflowUtils.modifyDamageAppliedFlat(ditem, -absorbed);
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
        pass: 'targetApplyDamage',
        macro: handleDamageReduction,
        priority: 990,
      },
      {
        pass: 'sceneApplyDamage',
        macro: projectedDamageReduction,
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
