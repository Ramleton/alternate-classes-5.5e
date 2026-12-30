import { EffectData } from 'types/effects.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  return !!workflow.activity.save;
};

const handle: MetamagicHandler = async ({ feature, workflow }) => {
  const {
    utils: { dialogUtils, effectUtils, socketUtils },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(workflow.actor, true);
  const selected = await dialogUtils.selectTargetDialog(
    feature.name,
    'Select a target of your spell to have Disadvantage on the saving throw',
    [...workflow.targets] as Token[],
    { userId },
  );
  if (!selected || !selected[0].length) return;
  const effectData: EffectData = {
    name: `${feature.name}: Disadvantage`,
    icon: feature.img!,
    duration: { seconds: 1 },
    origin: workflow.actor.uuid!,
    flags: {
      dae: {
        specialDuration: ['isSave'],
      },
    },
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
  const target = selected[0][0];
  await effectUtils.createEffect(target.actor!, effectData);
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eHeightenedSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: 3,
});
