import { getActivityData } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { HealActivity } from 'fvtt-types/Activity.js';
import { isValidClericSource } from '../../utils.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const feat = entity as Item<'feat'>;
  if (!feat.actor) return;
  const healActivity = workflow.activity;
  if (healActivity.type !== 'heal') return;
  if (!healActivity.healing.types.has('healing')) return;
  if (workflow.item.type !== 'spell') return;
  if (!isValidClericSource(workflow.item.system.sourceItem)) return;
  const {
    utils: { workflowUtils },
  } = chrisPremades;
  const spellLevel = workflow.castData.castLevel;
  const featHealActivity = (await getActivityData(
    feat,
    'heal',
  )) as HealActivity;
  featHealActivity.healing.custom.formula = `${2 * spellLevel}`;
  await workflowUtils.syntheticActivityDataRoll(
    featHealActivity,
    feat,
    feat.actor,
    [token],
  );
};

const macro: CPRMacro = {
  identifier: 'ac55eBlessedHealer',
  name: 'Life Domain: Blessed Healer',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'damageRollComplete',
        macro: handle,
        priority: 50,
      },
    ],
  },
};

export default macro;
