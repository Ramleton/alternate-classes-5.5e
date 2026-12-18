import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { CharacterDetails } from 'fvtt-types/ConfiguredActor.js';
import {
  getRemainingChannelDivinity,
  spendChannelDivinity,
} from '../../utils.js';

const handle: MidiMacroFunction = async ({ trigger: { entity }, workflow }) => {
  const target = workflow.targets.first() as Token;
  const feat = entity as Item<'feat'>;
  const totalLevel = (feat.actor!.system.details as CharacterDetails).level;
  if (!getRemainingChannelDivinity(feat.actor!)) return;
  if (totalLevel < 6 && workflow.actor!.id !== feat.actor!.id) return;
  if (workflow.attackRoll!.total! > target.actor!.system.attributes.ac.value)
    return;
  const {
    utils: { actorUtils, dialogUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const clericLevel = feat.actor!.classes['alternate-cleric'].system.levels;
  let dialogText = `You are about to miss your attack roll. Use ${feat.name}?`;
  if (workflow.actor!.id !== feat.actor!.id) {
    dialogText = `${workflow.actor.name} is about to miss their attack roll. Use ${feat.name}?`;
  }
  if (actorUtils.hasUsedReaction(feat.actor!)) return;
  const selection = await dialogUtils.confirm(feat.name, dialogText, {
    userId,
  });
  if (!selection) return;
  await workflowUtils.bonusAttack(workflow, `${clericLevel}`);
  await spendChannelDivinity(feat.actor!, 1);

  if (workflow.actor!.id !== feat.actor!.id)
    await actorUtils.setReactionUsed(feat.actor!);
};

const macro: CPRMacro = {
  identifier: 'ac55eDivineStrike',
  name: 'War Domain: Divine Strike',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'scenePostAttackRoll',
        macro: handle,
        priority: 200,
        disposition: 'ally',
        distance: 30,
      },
    ],
  },
};

export default macro;
