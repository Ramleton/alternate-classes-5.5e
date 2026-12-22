import { getActivityData } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { DamageActivity } from 'fvtt-types/Activity.js';

const MAX_SPELL_LEVEL = 5;
const BACKLASH_DICE_PER_LEVEL = 4;

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  if (workflow.item.type !== 'spell') return;
  if (workflow.item.system.school !== 'evo') return;
  if (workflow.castData.castLevel > MAX_SPELL_LEVEL) return;
  if (!['save', 'attack', 'damage'].includes(workflow.activity.type)) return;
  const {
    utils: { dialogUtils, genericUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  const feat = entity as Item<'feat'>;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    `Maximize damage of ${workflow.item.name}?`,
    { userId },
  );
  if (!selection) return;
  const newDamageRolls = workflow.damageRolls.map(
    async (roll) =>
      await Roll.create(roll.formula).evaluate({ maximize: true }),
  );
  await workflow.setDamageRolls(await Promise.all(newDamageRolls));
  if (feat.system.uses!.value) {
    await genericUtils.update(feat, { 'system.uses.spent': 1 });
  } else {
    const damageActivity = (await getActivityData(feat, 'damage')) as
      DamageActivity | undefined;
    if (!damageActivity) return;
    console.log('test');
    damageActivity.damage.parts[0].custom.formula = `${BACKLASH_DICE_PER_LEVEL * Math.max(1, workflow.castData.castLevel)}d6`;
    await workflowUtils.syntheticActivityDataRoll(
      damageActivity,
      feat,
      feat.actor!,
      [token],
    );
  }
};

const macro: CPRMacro = {
  identifier: 'ac55eMasterOfEvocation',
  name: 'Evoker: Master Of Evocation',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'damageRollComplete',
        macro: handle,
        priority: 900,
      },
    ],
  },
};

export default macro;
