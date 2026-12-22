import CPRMacro, {
  MidiActiveEffect,
  MidiMacroFunction,
} from 'chris-premades/macro.js';

const handleACBoost: MidiMacroFunction = async ({
  trigger: { entity },
  workflow,
}) => {
  const effect = entity as MidiActiveEffect;
  const actor = (effect.parent! as Item<'feat'>).actor;
  if (!actor) return;
  const {
    utils: { actorUtils, dialogUtils, socketUtils },
  } = chrisPremades;
  if (actorUtils.hasUsedReaction(actor)) return;
  const userId = socketUtils.firstOwner(actor, true);
  const selection = await dialogUtils.confirm(
    effect.name,
    'You were hit by an attack roll, use your reaction to add your intelligence modifier to your AC?',
    { userId },
  );
  if (!selection) return;
  if (
    actor.system.attributes.ac.value + actor.system.abilities.int.mod >
    workflow.attackRoll!.total!
  )
    workflow.aborted = true;
  await actorUtils.setReactionUsed(actor);
};

const macro: CPRMacro = {
  identifier: 'ac55eBladesong',
  name: 'Bladesinger: Bladesong',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'targetAttackRollComplete',
        macro: handleACBoost,
        priority: 0,
      },
    ],
  },
};

export default macro;
