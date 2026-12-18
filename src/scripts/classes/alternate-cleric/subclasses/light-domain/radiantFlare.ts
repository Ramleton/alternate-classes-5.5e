import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { CharacterDetails } from 'fvtt-types/ConfiguredActor.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const feat = entity as Item<'feat'>;
  if (!feat.actor) return;
  if (
    (feat.actor.system.details as CharacterDetails).level < 6 &&
    !workflow.hitTargets.has(token)
  )
    return;
  const target = workflow.hitTargets.first()! as Token;
  if (target.document.disposition !== token.document.disposition) return;
  const {
    utils: { actorUtils, dialogUtils, socketUtils },
  } = chrisPremades;
  if (actorUtils.hasUsedReaction(feat.actor!)) return;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    `${workflow.actor.name} hit ${target.actor!.name} with an attack, use ${feat.name}?`,
    { userId },
  );
  if (!selection) return;
  const saveWorkflow = await runActivity(feat, 'save', [workflow.token!]);
  await actorUtils.setReactionUsed(feat.actor);
  if (!saveWorkflow) return;
  if (!saveWorkflow.failedSaves.size) return;
  workflow.aborted = true;
};

const macro: CPRMacro = {
  identifier: 'ac55eRadiantFlare',
  name: 'Light Domain: Radiant Flare',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'sceneAttackRollComplete',
        macro: handle,
        priority: 0,
        distance: 30,
        disposition: 'enemy',
      },
    ],
  },
};

export default macro;
