import { getActivityData, runActivity } from 'automation/utils.js';
import CPRMacro, {
  MacroFunction,
  MidiActiveEffect,
} from 'chris-premades/macro.js';
import {
  getRemainingBardicInspiration,
  spendBardicInspiration,
} from '../class-features/utils.js';

const handleTurnStart: MacroFunction = async ({ trigger: { entity } }) => {
  const {
    utils: { dialogUtils, effectUtils, itemUtils, socketUtils },
  } = chrisPremades;
  const effect = entity as MidiActiveEffect;
  const originItem = (await effectUtils.getOriginItem(effect)) as Item<'feat'>;
  const bardicVirtuoso = itemUtils.getItemByIdentifier(
    originItem.actor!,
    'ac55eBardicVirtuoso',
  );
  if (bardicVirtuoso && getRemainingBardicInspiration(originItem.actor!)) {
    const userId = socketUtils.firstOwner(originItem.actor, true);
    const selection = await dialogUtils.confirm(
      'Irritating Tune',
      'Use a Bardic Inspiration to make Irritating Tune last until the start of your next turn?',
      {
        userId,
      },
    );
    if (!selection) return spendBardicInspiration(originItem.actor!, 1);
  }
  await originItem.actor!.endConcentration();
};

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
    identifier: 'irritatingTuneTargetEffect',
    parentEntity: effect,
  });
};

const macro: CPRMacro = {
  identifier: 'ac55eIrritatingTuneEffect',
  name: 'Irritating Tune: Effect',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  combat: [
    {
      pass: 'turnStart',
      macro: handleTurnStart,
      priority: 50,
    },
    {
      pass: 'turnStartNear',
      macro: handleTurnStartNear,
      priority: 50,
      distance: 30,
      disposition: 'enemy',
    },
  ],
};

export default macro;
