import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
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

  const roll = await rollUtils.rollDice('1d12', {
    entity: actor,
    chatMessage: true,
    flavor: 'Unstable Spell Result',
    mode: 'publicroll',
  });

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

const restoreSave: MidiMacroFunction = async ({ workflow }) => {
  const original = workflow['alternate-classes-55e']?.unstableOriginal;
  if (!original) return;
  const abilities = workflow.activity.save.ability;
  abilities.clear();
  original.forEach((key: string) => abilities.add(key));
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55eUnstableSpell',
  exclusive: true,
  cost: 2,
  preCheck,
  handle,
});

const macro: CPRMacro = {
  identifier: 'ac55eUnstableSpell',
  name: 'Metamagic: Unstable Spell',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [{ pass: 'rollFinished', macro: restoreSave, priority: 50 }],
  },
};

export default macro;
