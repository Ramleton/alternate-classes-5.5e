import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handle: MidiMacroFunction = async ({ workflow }) => {
  const {
    utils: { effectUtils },
  } = chrisPremades;
  const actor = workflow.actor as Actor5e;
  const saveDC = actor.classes['alternate-bard'].system.spellcasting.save;
  const effectData = {
    name: workflow.item.name,
    origin: workflow.item.uuid,
    img: workflow.item.img,
    duration: null,
    flags: {
      'chris-premades': {
        macros: {
          combat: ['ac55eIrritatingTuneEffect'],
        },
        castData: {
          saveDC,
        },
      },
    },
  };
  await effectUtils.createEffect(workflow.actor, effectData, {
    concentrationItem: workflow.item,
    rules: 'modern',
    identifier: 'irritatingTuneEffect',
    interdependent: true,
  });
};

const macro: CPRMacro = {
  identifier: 'ac55eIrritatingTune',
  name: 'Irritating Tune',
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
