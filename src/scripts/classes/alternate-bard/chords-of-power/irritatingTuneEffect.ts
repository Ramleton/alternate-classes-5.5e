import { getActivityData, runActivity } from 'automation/utils.js';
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
      'ac55eIrritatingTuneTargetEffect',
    )
  )
    return;
  const originItem = (await effectUtils.getOriginItem(effect)) as Item<'feat'>;
  const save = getActivityData(originItem, 'save');
  if (!save) return;
  const saveWorkflow = await runActivity(originItem, 'save', [target as Token]);
  if (!saveWorkflow || !saveWorkflow.failedSaves.size) return;
  const effectData = {
    name: 'Irritating Tune: Target',
    origin: originItem.uuid,
    img: originItem.img,
    duration: null,
    changes: [
      {
        key: 'flags.automated-conditions-5e.attack.disadvantage',
        mode: 0,
        value: 'opponentId !== effectOriginTokenId',
        priority: 0,
      },
    ],
  };
  await effectUtils.createEffect((target as Token).actor!, effectData, {
    concentrationItem: originItem,
    identifier: 'ac55eIrritatingTuneTargetEffect',
  });
};

export default generateConcentrationChordOfPowerEffect({
  name: 'Irritating Tune',
  targetDisposition: 'enemy',
  handleTurnStartNear,
});
