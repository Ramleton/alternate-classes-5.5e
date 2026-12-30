import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const preCheck: MetamagicPreCheck = async () => {
  return true;
};

const handle: MetamagicHandler = async ({ workflow }) => {
  const damageRolls = workflow.damageRolls;
  // One entry per individual die that rolled below the average for its size
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const candidates: any[] = [];
  damageRolls.forEach((damageRoll, rollIndex) => {
    damageRoll.terms.forEach((term, termIndex) => {
      if (!(term instanceof foundry.dice.terms.Die)) return;
      const average = (term.faces! + 1) / 2;
      const flavor = term.flavor?.length
        ? term.flavor
        : ((damageRoll.options as { type?: string }).type ?? '');
      term.results.forEach((result, dieIndex) => {
        // Skip dice that were dropped or already rerolled by a modifier
        if (!result.active || result.result >= average) return;
        candidates.push({
          rollIndex,
          termIndex,
          dieIndex,
          faces: term.faces,
          value: result.result,
          modifiers: term.modifiers.join(''),
          flavor,
        });
      });
    });
  });
  if (!candidates.length) return;

  const { DialogApp } = chrisPremades;
  const selection = await DialogApp.dialog(
    workflow.item.name,
    `Choose up to ${Math.max(1, workflow.actor.system.abilities.cha.mod)} damage dice to re-roll. You must keep the new results.`,
    [
      [
        'checkbox',
        candidates.map((die, i) => ({
          label: `d${die.faces}${die.flavor ? ` [${die.flavor}]` : ''}: rolled ${die.value}`,
          name: `die-${i}`,
        })),
        { displayAsRows: true },
      ],
    ],
    'yesNo',
  );
  if (!selection?.buttons) return;
  const chosen = candidates.filter((_, i) => selection[`die-${i}`]);
  if (!chosen.length) return;

  // One roll for every chosen die, so there is a single chat message.
  // Each 1dN is its own term, so rerolled.dice lines up with `chosen`.
  const rerolled = await new Roll(
    chosen.map((die) => `1d${die.faces}${die.modifiers}`).join(' + '),
  ).evaluate();

  chosen.forEach((die, i) => {
    const term = damageRolls[die.rollIndex].terms[
      die.termIndex
    ] as foundry.dice.terms.Die;
    term.results[die.dieIndex].result = rerolled.dice[i].total!;
  });

  // Rebuild each touched roll so its total reflects the new dice
  const newDamageRolls = [...damageRolls];
  for (const rollIndex of new Set(chosen.map((die) => die.rollIndex))) {
    const original = damageRolls[rollIndex];
    newDamageRolls[rollIndex] = (original.constructor as typeof Roll).fromTerms(
      original.terms,
      original.options,
    ) as typeof original;
  }
  await workflow.setDamageRolls(newDamageRolls);
};

addMetamagicHandler({
  pass: 'applyDamage',
  cprIdentifier: 'ac55eEmpoweredSpell',
  exclusive: false,
  preCheck,
  handle,
  cost: 1,
});
