import generateConcentrationChordOfPowerEffect from './factories/concentrationChordsEffectFactory.js';

const macro = generateConcentrationChordOfPowerEffect({
  name: 'Mythic Anthem',
});

macro.movement = [
  {
    pass: 'moved',
    macro: async () => {
      const {
        utils: { genericUtils },
      } = chrisPremades;
      genericUtils.notify(
        'The actor concentrating on Mythic Anthem was moved. If this movement was voluntary, the effects of Mythic Anthem end.',
        'warn',
      );
    },
    priority: 0,
  },
];

export default macro;
