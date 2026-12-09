import { MacroFunction } from 'chris-premades/macro.js';
import generateConcentrationChordOfPowerEffect from './factories/concentrationChordsEffectFactory.js';

const handleTurnStartNear: MacroFunction = async ({
  trigger: { target, entity: effect },
}) => {
  const {
    utils: { effectUtils },
  } = chrisPremades;
  if (
    effectUtils.getEffectByIdentifier(
      (target as Token).actor!,
      'ac55eLayOfAlacrityTargetEffect',
    )
  )
    return;
  const originItem = (await effectUtils.getOriginItem(effect)) as Item<'feat'>;
  const moveIncrease = Math.max(
    5,
    originItem.actor!.system.abilities.cha.mod * 5,
  );
  const effectData = {
    name: 'Lay of Alacrity: Target',
    origin: originItem.uuid,
    img: originItem.img,
    duration: {
      turns: 1,
    },
    changes: [
      {
        key: 'system.attributes.movement.all',
        mode: 0,
        value: `+${moveIncrease}`,
        priority: 0,
      },
    ],
  };
  await effectUtils.createEffect((target as Token).actor!, effectData, {
    identifier: 'ac55eLayOfAlacrityTargetEffect',
  });
};

export default generateConcentrationChordOfPowerEffect({
  name: 'Lay of Alacrity',
  targetDisposition: 'ally',
  handleTurnStartNear,
});
