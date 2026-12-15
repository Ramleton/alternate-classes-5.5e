import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  if (!workflow.isCritical) return;
  const {
    utils: { actorUtils, dialogUtils, socketUtils, tokenUtils },
  } = chrisPremades;
  const target = workflow.targets.first() as Token;
  if (!tokenUtils.canSee(token, target)) return;
  if (target.document.disposition !== token.document.disposition) return;
  const feat = entity as Item<'feat'>;
  if (actorUtils.hasUsedReaction(feat.actor!)) return;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    `${target.actor!.name} has been critically hit, cancel the critical hit?`,
    { userId },
  );
  if (!selection) return;
  await runActivity(feat, 'use', [target]);
  workflow.isCritical = false;
};

const macro: CPRMacro = {
  identifier: 'ac55eRebukeDeath',
  name: 'Death Domain: Rebuke Death',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'sceneAttackRollComplete',
        macro: handle,
        priority: 100,
      },
    ],
  },
};

export default macro;
