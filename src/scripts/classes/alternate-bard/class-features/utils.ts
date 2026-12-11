import { ScaleValueTypeDice } from 'fvtt-types/CharacterSystemData.js';

export const getBardicInspiration = (
  actor: Actor5e,
): Item<'feat'> | undefined => {
  const {
    utils: { itemUtils },
  } = chrisPremades;
  const bardicInspiration = itemUtils.getItemByIdentifier(
    actor,
    'ac55eBardicInspiration',
  );
  return bardicInspiration as Item<'feat'> | undefined;
};

export const getRemainingBardicInspiration = (actor: Actor5e): number => {
  const bardicInspiration = getBardicInspiration(actor);
  return bardicInspiration?.system.uses!.value || 0;
};

export const spendBardicInspiration = async (actor: Actor5e, uses: number) => {
  const bardicInspiration = getBardicInspiration(actor);
  if (!bardicInspiration) return false;
  const {
    utils: { genericUtils },
  } = chrisPremades;
  await genericUtils.update(bardicInspiration, {
    'system.uses.spent': bardicInspiration.system.uses!.spent + uses,
  });
};

export const getBardicInspirationDie = (actor: Actor5e): ScaleValueTypeDice => {
  return actor.system.scale['alternate-bard'][
    'bardic-inspiration'
  ] as ScaleValueTypeDice;
};
