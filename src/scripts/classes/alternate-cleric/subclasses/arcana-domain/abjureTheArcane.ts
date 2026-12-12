import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { EffectData } from 'types/effects.js';

const getNearbySpellcasters = (token: Token) => {
  const {
    utils: { tokenUtils },
  } = chrisPremades;
  return tokenUtils
    .findNearby(token, 30, 'enemy', {
      includeIncapacitated: true,
      includeToken: false,
    })
    .filter((t) =>
      t.actor!.items.some((i) => (i as { type: string }).type === 'spell'),
    );
};

const handle: MidiMacroFunction = async ({ trigger: { entity, token } }) => {
  const nearbySpellcasters = getNearbySpellcasters(token);
  const {
    utils: { effectUtils, genericUtils },
  } = chrisPremades;
  if (!nearbySpellcasters) {
    return genericUtils.notify("There aren't any spellcasters nearby.", 'info');
  }
  const feat = entity as Item<'feat'>;
  const effectData: EffectData = {
    name: `${feat.name}: Save Disadvantage`,
    icon: feat.img!,
    duration: { seconds: 1 },
    origin: '',
    flags: { dae: { specialDuration: ['isSave'] } },
    changes: [
      {
        key: 'flags.automated-conditions-5e.save.disadvantage',
        mode: 0,
        value: '1',
        priority: 0,
      },
    ],
    statuses: [],
  };
  const magicalSpecies = ['celestial', 'elemental', 'fey', 'fiend'];
  const disadvantageTargets = new Set<Token>(
    nearbySpellcasters.filter((t) =>
      magicalSpecies.includes(t.actor!.system.details.type.value as string),
    ),
  );
  nearbySpellcasters
    .filter((t) =>
      t.actor!.effects.some((e) =>
        e.name.toLowerCase().includes('concentrating'),
      ),
    )
    .forEach((t) => disadvantageTargets.add(t));
  for (const target of disadvantageTargets) {
    await effectUtils.createEffect(target.actor!, effectData, {
      parentEntity: feat,
    });
  }
  await runActivity(feat, 'save', nearbySpellcasters);
};

const macro: CPRMacro = {
  identifier: 'ac55eAbjureTheArcane',
  name: 'Arcana Domain: Abjure The Arcane',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    item: [
      {
        pass: 'rollFinished',
        macro: handle,
        priority: 0,
        activities: ['use'],
      },
    ],
  },
};

export default macro;
