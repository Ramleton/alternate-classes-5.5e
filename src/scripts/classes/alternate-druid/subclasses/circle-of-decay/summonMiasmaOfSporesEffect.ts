import { getActivityData, runActivity } from 'automation/utils.js';
import CPRMacro, {
  MacroFunction,
  MidiActiveEffect,
} from 'chris-premades/macro.js';
import { SaveActivity } from 'fvtt-types/Activity.js';

const handle: MacroFunction = async ({
  trigger: { entity, token, target },
}) => {
  const effect = entity as MidiActiveEffect;
  const {
    utils: { itemUtils, workflowUtils },
  } = chrisPremades;
  const origin = (await fromUuid(effect.origin)) as unknown as Actor5e;
  console.log(origin);
  const feat = itemUtils.getItemByIdentifier(
    origin,
    'ac55eFungalGuardian',
  ) as Item<'feat'>;
  const druidLevels = origin.classes['alternate-druid'].system.levels;
  console.log(origin);
  let numDice = 1;
  if (druidLevels < 6) return await runActivity(feat, 'save', [target!]);
  if (druidLevels >= 6 && druidLevels < 10) numDice = 2;
  else if (druidLevels >= 10 && druidLevels < 18) numDice = 3;
  else if (druidLevels >= 18) numDice = 4;
  const saveActivity = (await getActivityData(feat, 'save')) as SaveActivity;
  console.log(origin);
  if (!saveActivity) return;
  saveActivity.damage.parts[0].number = numDice;
  return await workflowUtils.syntheticActivityDataRoll(
    saveActivity,
    feat,
    token.actor!,
    [target!],
  );
};

const macro: CPRMacro = {
  identifier: 'ac55eSummonMiasmaOfSporesEffect',
  name: 'Circle of Decay: Summon Miasma of Spores Effect',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  combat: [
    {
      pass: 'turnStartNear',
      macro: handle,
      priority: 0,
      distance: 5,
      disposition: 'enemy',
    },
  ],
};

export default macro;
