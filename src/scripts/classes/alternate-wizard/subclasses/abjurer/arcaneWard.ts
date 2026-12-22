import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { EffectData } from 'types/effects.js';
import { ARCANE_WARD_ID } from './utils.js';

const createWard: MidiMacroFunction = async ({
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
      (entry) =>
        entry.keyPath.startsWith('system.spells.spell') && entry.delta < 0,
    )
  )
    return;
  const feat = entity as Item<'feat'>;
  if (!feat.system.uses!.value) return;
  const {
    utils: { dialogUtils, effectUtils, socketUtils, genericUtils },
  } = chrisPremades;
  const arcaneWard = effectUtils.getEffectByIdentifier(
    feat.actor!,
    ARCANE_WARD_ID,
  );
  if (arcaneWard) return;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    'Create Arcane Ward?',
    { userId },
  );
  if (!selection) return;
  const hpAmount =
    2 * feat.actor!.classes['alternate-wizard'].system.levels +
    feat.actor!.system.abilities.int.mod;
  const effectData: EffectData = {
    name: `Arcane Ward: ${hpAmount} HP`,
    icon: feat.img!,
    duration: {},
    origin: feat.uuid!,
    flags: {
      dae: {
        specialDuration: ['longRest'],
      },
      'chris-premades': {
        macros: {
          midi: {
            actor: [ARCANE_WARD_ID],
          },
        },
      },
    },
    changes: [],
    statuses: [],
  };
  await effectUtils.createEffect(feat.actor!, effectData, {
    parentEntity: feat,
    identifier: ARCANE_WARD_ID,
    rules: 'modern',
  });
  await genericUtils.update(feat, { 'system.uses.spent': 1 });
};

const regenWard: MidiMacroFunction = async ({
  trigger: { entity },
  workflow,
}) => {
  const deltas = workflow.chatCard?.system?.deltas?.actor as {
    keyPath: string;
    delta: number;
  }[];
  if (
    !deltas?.some(
      (entry) =>
        entry.keyPath.startsWith('system.spells.spell') && entry.delta < 0,
    )
  )
    return;
  const {
    utils: { genericUtils, effectUtils },
  } = chrisPremades;
  const feat = entity as Item<'feat'>;
  const effect = effectUtils.getEffectByIdentifier(feat.actor!, ARCANE_WARD_ID);
  if (!effect) return;

  const spellLevel = parseInt(
    deltas
      .find((entry) => entry.keyPath.startsWith('system.spells.spell'))!
      .keyPath.split('.')[2]
      .charAt(5),
  );
  const hpAmount = parseInt(effect.name.split(' ')[2]) + 2 * spellLevel;
  await genericUtils.update(effect, { name: `Arcane Ward: ${hpAmount} HP` });
};

const macro: CPRMacro = {
  identifier: 'ac55eArcaneWard',
  name: 'Abjurer: Arcane Ward',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'rollFinished',
        macro: createWard,
        priority: 0,
      },
    ],
    item: [
      {
        pass: 'rollFinished',
        macro: regenWard,
        priority: 0,
        activities: ['regen'],
      },
    ],
  },
};

export default macro;
