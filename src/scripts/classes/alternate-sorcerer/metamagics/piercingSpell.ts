import { DamageType } from 'types/damage.js';
import { EffectData } from 'types/effects.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const OTHER_VALID_ACTIVITY_TYPES = new Set(['attack', 'save']);

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  if (workflow.activity.type === 'damage') return true;
  return (
    OTHER_VALID_ACTIVITY_TYPES.has(workflow.activity.type) &&
    !!workflow.activity.damage.parts[0]?.types?.size
  );
};

const handle: MetamagicHandler = async ({ feature, workflow }) => {
  const types = workflow.activity.damage.parts[0].types as Set<DamageType>;
  let effectData: EffectData | undefined;
  const {
    utils: { dialogUtils, effectUtils, socketUtils },
  } = chrisPremades;
  if (types.size === 1) {
    const type = types.first()!;
    effectData = {
      name: `Piercing Spell: ${type.capitalize()}`,
      icon: feature.img!,
      duration: { seconds: 1 },
      origin: workflow.actor.uuid,
      flags: {
        'chris-premades': {
          effect: {
            noAnimation: true,
          },
        },
      },
      changes: [
        {
          key: 'system.traits.di.value',
          mode: 2,
          value: '-' + type,
          priority: 0,
        },
        {
          key: 'system.traits.dr.value',
          mode: 2,
          value: type,
          priority: 0,
        },
        {
          key: 'system.traits.dr.value',
          mode: 2,
          value: '-' + type,
          priority: 0,
        },
      ],
      statuses: [],
    };
  } else {
    const userId = socketUtils.firstOwner(workflow.actor, true);
    const selection = (await dialogUtils.buttonDialog(
      feature.name,
      'Select a Damage Type',
      [...types.map((t) => [t.capitalize(), t] as [string, string])],
      { userId },
    )) as DamageType | undefined;
    if (!selection) return;
    effectData = {
      name: `Piercing Spell: ${selection.capitalize()}`,
      icon: feature.img!,
      duration: { seconds: 1 },
      origin: workflow.actor.uuid,
      flags: {
        'chris-premades': {
          effect: {
            noAnimation: true,
          },
        },
      },
      changes: [
        {
          key: 'system.traits.di.value',
          mode: 2,
          value: '-' + selection,
          priority: 0,
        },
        {
          key: 'system.traits.dr.value',
          mode: 2,
          value: selection,
          priority: 0,
        },
        {
          key: 'system.traits.dr.value',
          mode: 2,
          value: '-' + selection,
          priority: 0,
        },
      ],
      statuses: [],
    };
  }
  const effects: ActiveEffect[] = [];
  for (const target of workflow.targets) {
    effects.push(
      await effectUtils.createEffect(target.actor!, effectData, {
        parentEntity: workflow,
      }),
    );
  }
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55ePiercingSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 1,
});
