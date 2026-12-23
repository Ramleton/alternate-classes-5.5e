import { getActivityData, runActivity } from 'automation/utils.js';
import CPRMacro, { MacroFunction } from 'chris-premades/macro.js';
import { SaveActivity } from 'fvtt-types/Activity.js';

const handle: MacroFunction = async ({
  trigger: { entity, token, target },
}) => {
  const feat = entity as Item<'feat'>;
  const {
    utils: { itemUtils, tokenUtils, workflowUtils },
  } = chrisPremades;
  const virulentSpores = itemUtils.getItemByIdentifier(
    feat.actor!,
    'ac55eVirulentSpores',
  );
  if (!virulentSpores && tokenUtils.getDistance(token, target!) > 10) return;
  const druidLevels = feat.actor!.classes['alternate-druid'].system.levels;
  let numDice = 1;
  if (druidLevels < 6) return await runActivity(feat, 'save', [target!]);
  if (druidLevels >= 6 && druidLevels < 10) numDice = 2;
  else if (druidLevels >= 10 && druidLevels < 18) numDice = 3;
  else if (druidLevels >= 18) numDice = 4;
  const saveActivity = (await getActivityData(feat, 'save')) as SaveActivity;
  if (!saveActivity) return;
  saveActivity.damage.parts[0].number = numDice;
  return await workflowUtils.syntheticActivityDataRoll(
    saveActivity,
    feat,
    feat.actor!,
    [target!],
  );
};

const macro: CPRMacro = {
  identifier: 'ac55eFungalGuardian',
  name: 'Circle of Decay: Fungal Guardian',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  combat: [
    {
      pass: 'turnStartNear',
      macro: handle,
      priority: 0,
      distance: 15,
      disposition: 'enemy',
    },
  ],
};

export default macro;
