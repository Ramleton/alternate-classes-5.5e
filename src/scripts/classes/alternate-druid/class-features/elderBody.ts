import CPRMacro, { MacroFunction } from 'chris-premades/macro.js';

const handle: MacroFunction = async ({ trigger: { entity, roll } }) => {
  const feat = entity as Item<'feat'>;
  const actor = feat.actor;
  if (!actor) return;

  // Only a failed save qualifies. With no DC on the roll we can't tell
  // whether it failed, so skip rather than prompt on every save.
  const dc = roll.options.target as number | undefined;
  if (roll.total >= dc) return;

  const {
    utils: { actorUtils, dialogUtils, genericUtils, itemUtils, socketUtils },
  } = chrisPremades;
  if (actorUtils.hasUsedReaction(actor)) return;
  const primalSurge = itemUtils.getItemByIdentifier(
    actor,
    'ac55ePrimalSurge',
  ) as Item<'feat'> | undefined;
  if (!primalSurge?.system.uses?.value) return;

  const userId = socketUtils.firstOwner(actor, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    `You failed the saving throw (${roll.total} vs DC ${dc}). Expend a Primal Surge and your reaction to repeat it?`,
    { userId },
  );
  if (!selection) return;

  await genericUtils.update(primalSurge, {
    'system.uses.spent': primalSurge.system.uses!.spent + 1,
  });
  await actorUtils.setReactionUsed(actor);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const newRoll = await (roll as any).reroll();
  await newRoll.toMessage({
    speaker: actor,
    flavor: `${feat.name}: repeated saving throw`,
    rollMode: game.settings!.get('core', 'rollMode'),
  });
  return newRoll;
};

const macro: CPRMacro = {
  identifier: 'ac55eElderBody',
  name: 'Alternate Druid: Elder Body',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  save: [
    {
      pass: 'post',
      macro: handle,
      priority: 900,
    },
  ],
};

export default macro;
