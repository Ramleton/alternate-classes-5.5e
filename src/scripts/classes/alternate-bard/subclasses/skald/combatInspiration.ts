import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import {
  getBardicInspirationDie,
  getRemainingBardicInspiration,
  spendBardicInspiration,
} from '../../class-features/utils.js';

const handleAttack: MidiMacroFunction = async ({ workflow }) => {
  const {
    utils: { dialogUtils, genericUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  const bard = workflow.actor as Actor5e;
  const roll = workflow.attackRoll as unknown as {
    total: number;
    isCritical: boolean;
    isFumble: boolean;
  };
  const target = workflow.targets.first() as Token | undefined;
  if (!roll || !target) return;

  // A natural 20 always hits and a natural 1 always misses, so a die can't change either
  if (roll.isCritical || roll.isFumble) return;

  // Hits aren't decided until after this pass, so compare the total to the target's AC
  const ac = target.actor?.system.attributes.ac.value;
  if (ac === undefined || roll.total >= ac) return;
  if (!getRemainingBardicInspiration(bard)) return;

  const userId = socketUtils.firstOwner(bard, true);
  const selection = await dialogUtils.confirm(
    'Combat Inspiration',
    'You are about to miss this Attack Roll. Spend a Bardic Inspiration die to add it to the Attack Roll?',
    { userId },
  );
  if (!selection) return;

  const die = getBardicInspirationDie(bard);
  await spendBardicInspiration(bard, 1);
  await workflowUtils.bonusAttack(workflow, `1${die.die}`);

  genericUtils.notify(
    'Combat Inspiration: added a Bardic Inspiration die to the attack roll.',
    'info',
  );
};

const macro: CPRMacro = {
  identifier: 'ac55eCombatInspiration',
  name: 'Skald: Combat Inspiration',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'postAttackRoll',
        macro: handleAttack,
        priority: 10,
      },
    ],
  },
};

export default macro;
