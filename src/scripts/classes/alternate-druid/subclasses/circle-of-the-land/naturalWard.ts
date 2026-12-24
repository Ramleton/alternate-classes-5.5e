import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { DamageType } from 'types/damage.js';
import { EffectData } from 'types/effects.js';

const RESISTED_DAMAGE_TYPES = new Set<DamageType>([
  'acid',
  'cold',
  'fire',
  'lightning',
  'poison',
  'thunder',
]);

const handle: MidiMacroFunction = async ({ trigger: { entity }, ditem }) => {
  const damageTypes = ditem!.damageDetail.map((d) => d.type);
  if (!damageTypes.some((d) => RESISTED_DAMAGE_TYPES.has(d))) return;
  const {
    utils: { actorUtils, dialogUtils, effectUtils, socketUtils },
  } = chrisPremades;
  const feat = entity as Item<'feat'>;
  if (actorUtils.hasUsedReaction(feat.actor!)) return;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    `You were hit by a damage type you can resist. Use your reaction?`,
    { userId },
  );
  if (!selection) return;
  const resistedOptions = RESISTED_DAMAGE_TYPES.intersection(
    new Set(damageTypes),
  );
  let selectedResistance = resistedOptions[0];
  if (resistedOptions.size > 1) {
    selectedResistance = await dialogUtils.buttonDialog(
      feat.name,
      'Choose a Damage Type to resist',
      [...resistedOptions].map((o) => [o.capitalize(), o]) as [
        string,
        string,
      ][],
    );
  }
  const effectData: EffectData = {
    name: `${feat.name}: Damage Resistance`,
    icon: feat.img!,
    duration: {},
    origin: feat.actor!.uuid!,
    flags: {},
    changes: [
      {
        key: 'system.traits.dr.value',
        mode: CONST.ACTIVE_EFFECT_MODES.ADD,
        value: selectedResistance,
        priority: 0,
      },
    ],
    statuses: [],
  };
  await effectUtils.createEffect(feat.actor!, effectData);
};

const macro: CPRMacro = {
  identifier: 'ac55eNaturalWard',
  name: 'Circle Of The Land: Natural Ward',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'targetApplyDamage',
        macro: handle,
        priority: 0,
      },
    ],
  },
};

export default macro;
