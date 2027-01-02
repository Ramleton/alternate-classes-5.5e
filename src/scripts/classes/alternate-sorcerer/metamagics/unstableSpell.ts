import { Workflow } from '@midi-qol/types/module/Workflow.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';

const RESULT_TABLE: Record<number, string> = {
  2: 'str',
  3: 'str',
  4: 'dex',
  5: 'dex',
  6: 'con',
  7: 'con',
  8: 'wis',
  9: 'wis',
  10: 'int',
  11: 'cha',
};

const preCheck: MetamagicPreCheck = async ({ workflow }) =>
  workflow.activity.type === 'save';

const handle: MetamagicHandler = async ({ workflow, feature }) => {
  const {
    utils: { dialogUtils, genericUtils, socketUtils, rollUtils },
  } = chrisPremades;
  const actor = feature.actor!;

  const { roll, message } = await rollUtils.rollDice('1d12', {
    entity: actor,
    chatMessage: true,
    flavor: 'Unstable Spell Result',
    mode: 'publicroll',
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (game as any).dice3d?.waitFor3DAnimationByMessageID(message!.id);

  if (roll.total === 1) {
    workflow.aborted = true;
    genericUtils.notify('Unstable Spell: The spell failed!', 'warn');
    return true;
  }

  let ability: string | undefined = RESULT_TABLE[roll.total];
  if (roll.total === 12) {
    const buttons: [string, string][] = Object.entries(
      CONFIG.DND5E.abilities,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ).map(([key, config]) => [(config as any).label, key]);
    ability = (await dialogUtils.buttonDialog(
      feature.name,
      'Choose the saving throw',
      buttons,
      { userId: socketUtils.firstOwner(actor, true) },
    )) as string | undefined;
  }
  if (!ability) return true;

  const abilities = workflow.activity.save.ability;
  workflow['alternate-classes-55e'].unstableOriginal = [...abilities];
  abilities.clear();
  abilities.add(ability);

  genericUtils.notify(
    `Unstable Spell: the save is now ${CONFIG.DND5E.abilities[ability].label}.`,
    'info',
  );
  return true;
};

const calculateCost = ({ workflow }: { workflow: Workflow }) => {
  const hasUnstableSorcery = !!(workflow.actor as Actor5e).items.find(
    (i) => i.system.identifier === 'unstable-sorcery',
  );
  if (hasUnstableSorcery) return 1;
  return 2;
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eUnstableSpell',
  exclusive: true,
  cost: calculateCost,
  preCheck,
  handle,
});
