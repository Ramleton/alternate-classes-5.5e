import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { EffectData } from 'types/effects.js';

const handle: MidiMacroFunction = async ({ trigger: { entity }, workflow }) => {
  const feat = entity as Item<'feat'>;
  const {
    utils: { effectUtils },
  } = chrisPremades;
  const sourceEffectData: EffectData = {
    name: `${feat.name}: Source`,
    icon: feat.img!,
    duration: {},
    origin: feat.uuid!,
    flags: {
      dae: {
        specialDuration: ['longRest'],
      },
    },
    changes: [],
    statuses: [],
  };
  const sourceEffect = await effectUtils.createEffect(
    feat.actor!,
    sourceEffectData,
  );

  const targetStealthProficiency = (workflow.targets.first() as Token).actor!
    .system.skills.ste.proficient;
  const newProf = targetStealthProficiency < 1 ? 1 : 2;

  const targetEffectData: EffectData = {
    name: `${feat.name}: Target`,
    icon: feat.img!,
    duration: {},
    origin: '',
    flags: {
      dae: {
        specialDuration: ['longRest'],
      },
    },
    changes: [
      {
        key: 'system.skills.ste.value',
        mode: 4,
        value: newProf + '',
        priority: 20,
      },
    ],
    statuses: [],
  };

  await effectUtils.createEffect(workflow.target.actor!, targetEffectData, {
    parentEntity: sourceEffect,
    interdependent: true,
    rules: 'modern',
  });
};

const macro: CPRMacro = {
  identifier: 'ac55eTrickstersMantle',
  name: 'Trickery Domain: Tricksters Mantle',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    item: [
      {
        pass: 'rollFinished',
        macro: handle,
        priority: 100,
        activities: ['use'],
      },
    ],
  },
};

export default macro;
