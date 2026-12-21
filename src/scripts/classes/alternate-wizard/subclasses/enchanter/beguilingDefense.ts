import { getSpellData } from 'automation/spellUtils.js';
import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  if ((workflow.actor as Actor5e).system.traits.ci.value.has('charmed')) return;
  const {
    utils: { actorUtils, dialogUtils, socketUtils, tokenUtils },
  } = chrisPremades;
  const feat = entity as Item<'feat'>;
  if (!feat.system.uses!.value && !getSpellData(feat.actor!).hasSpellSlots)
    return;
  if (actorUtils.hasUsedReaction(feat.actor!)) return;
  if (!tokenUtils.canSee(token, workflow.token!)) return;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    `You were hit by an attack roll, use ${feat.name}?`,
    { userId },
  );
  if (!selection) return;
  const saveWorkflow = await runActivity(feat, 'save', [workflow.token!]);
  if (!saveWorkflow || saveWorkflow.failedSaves.size) return;
  workflow.aborted = true;
};

const macro: CPRMacro = {
  identifier: 'ac55eBeguilingDefense',
  name: 'Enchantment: Beguiling Defense',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'targetAttackRollComplete',
        macro: handle,
        priority: 10,
        distance: 30,
      },
    ],
  },
};

export default macro;
