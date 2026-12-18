import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { getRemainingChannelDivinity } from '../../utils.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
  ditem,
}) => {
  const feat = entity as Item<'feat'>;
  if (!feat.actor) return;
  const {
    utils: { actorUtils, tokenUtils },
  } = chrisPremades;
  if (actorUtils.hasUsedReaction(feat.actor)) return;
  if (!tokenUtils.canSee(token, workflow.token!)) return;
  if (!getRemainingChannelDivinity(feat.actor)) return;
  if (!ditem!.totalDamage) return;
  await runActivity(feat, 'save', [workflow.token!]);
};

const macro: CPRMacro = {
  identifier: 'ac55eTempestuousRebuke',
  name: 'Tempest Domain: Tempestuous Rebuke',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'targetApplyDamage',
        macro: handle,
        priority: 100,
        distance: 30,
      },
    ],
  },
};

export default macro;
