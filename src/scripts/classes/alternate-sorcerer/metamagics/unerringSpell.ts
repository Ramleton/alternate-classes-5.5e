import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const EFFECT_ID = 'ac55ePiercingSpellEffect';

const coverBonus = (actor: Actor5e): number => {
  if (actor.statuses.has('coverThreeQuarters')) return 5;
  if (actor.statuses.has('coverHalf')) return 2;
  return 0;
};

const change = (key: string, value: string) => ({
  key: `flags.automated-conditions-5e.${key}`,
  mode: 0,
  value,
  priority: 20,
});

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  const { activity } = workflow;
  const eligible =
    activity.type === 'attack' ||
    (activity.type === 'save' && activity.save.ability.has('dex'));
  // Don't offer it if there's no cover to ignore
  return (
    eligible &&
    [...workflow.targets].some((t) => t.actor && coverBonus(t.actor))
  );
};

const handle: MetamagicHandler = async ({ workflow, feature }) => {
  const {
    utils: { effectUtils },
  } = chrisPremades;
  const base = { name: feature.name, img: feature.img, origin: feature.uuid };

  if (workflow.activity.type === 'attack') {
    await effectUtils.createEffect(
      feature.actor!,
      {
        ...base,
        changes: [
          change(
            'grants.modifyAC',
            'bonus=-2; opponentActor.statuses.coverHalf && !opponentActor.statuses.coverThreeQuarters',
          ),
          change(
            'grants.modifyAC',
            'bonus=-5; opponentActor.statuses.coverThreeQuarters',
          ),
        ],
      },
      { identifier: EFFECT_ID },
    );
    return true;
  }

  for (const { actor } of workflow.targets) {
    const bonus = actor ? coverBonus(actor) : 0;
    if (!bonus) continue;
    await effectUtils.createEffect(
      actor!,
      {
        ...base,
        changes: [change('save.bonus', `bonus=-${bonus}; once; ability.dex`)],
      },
      { identifier: EFFECT_ID },
    );
  }
  return true;
};

const cleanup: MidiMacroFunction = async ({
  trigger: { entity },
  workflow,
}) => {
  const {
    utils: { effectUtils, genericUtils },
  } = chrisPremades;
  const caster = (entity as Item<'feat'>).actor;
  const actors = [caster, ...[...workflow.targets].map((t) => t.actor)];
  for (const actor of actors) {
    if (!actor) continue;
    const effect = effectUtils.getEffectByIdentifier(actor, EFFECT_ID);
    if (effect) await genericUtils.remove(effect);
  }
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eUnerringSpell',
  exclusive: true,
  cost: 1,
  preCheck,
  handle,
});

const macro: CPRMacro = {
  identifier: 'ac55eUnerringSpell',
  name: 'Metamagic: Unerring Spell',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [{ pass: 'rollFinished', macro: cleanup, priority: 50 }],
  },
};

export default macro;
