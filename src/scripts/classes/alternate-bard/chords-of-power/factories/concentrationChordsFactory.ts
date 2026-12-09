import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const generateConcentrationChordOfPower = (name: string) => {
  const formattedName = name
    .split(' ')
    .map((s) => s.capitalize())
    .join('');
  const handle: MidiMacroFunction = async ({ workflow }) => {
    const {
      utils: { effectUtils },
    } = chrisPremades;
    const effectData = {
      name: `${workflow.item.name}: Source`,
      origin: workflow.item.uuid,
      img: workflow.item.img,
      duration: null,
      flags: {
        'chris-premades': {
          macros: {
            midi: {
              actor: [`ac55e${formattedName}Effect`],
            },
            combat: [`ac55e${formattedName}Effect`],
            movement: [`ac55e${formattedName}Effect`],
          },
        },
      },
    };
    await effectUtils.createEffect(workflow.actor, effectData, {
      concentrationItem: workflow.item,
      rules: 'modern',
      identifier: `${formattedName.charAt(0).toLowerCase() + formattedName.slice(1)}Effect`,
      parentEntity: workflow.item,
    });
  };

  return {
    identifier: `ac55e${formattedName}`,
    name: `Chords of Power: ${name}`,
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
  } as CPRMacro;
};

export default generateConcentrationChordOfPower;
