import {
  getAvailableSlots,
  promptSpellSlotChoice,
} from 'automation/spellUtils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const SPELL_CHECK_QUERY = 'alternate-classes-55e.spellCheck';
const COUNTERSPELL_RANGE = 60;
const MIN_SLOT_LEVEL = 3;

type Ability = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

interface SpellCheckData {
  actorUuid: string;
  ability: Ability;
  spellLevel: number;
  advantage: boolean;
}

const rollSpellCheck = async ({
  actorUuid,
  ability,
  spellLevel,
  advantage,
}: SpellCheckData): Promise<number | null> => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const actor = (await fromUuid(actorUuid)) as any;
  const roll = (configure: boolean) =>
    actor.rollAbilityCheck(
      { ability, advantage, rolls: [{ parts: [`${spellLevel}`] }] },
      { configure },
      { data: { flavor: `Counterspell check (+${spellLevel} spell level)` } },
    );
  // Closing the dialog still rolls, just without prompting
  const rolls = (await roll(true)) ?? (await roll(false));
  return rolls?.[0]?.total ?? null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(CONFIG as any).queries[SPELL_CHECK_QUERY] = rollSpellCheck;

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  if (workflow.item.type !== 'spell') return;
  if (workflow.aborted) return;
  if (workflow.token?.document?.disposition === token.document.disposition)
    return;
  const {
    utils: { actorUtils, dialogUtils, genericUtils, socketUtils },
  } = chrisPremades;
  const spell = entity as Item<'spell'>;
  if (actorUtils.hasUsedReaction(spell.actor!)) return;
  if (!getAvailableSlots(spell.actor!, 3).length) return;
  const userId = socketUtils.firstOwner(spell.actor!, true);
  const selection = await dialogUtils.confirm(
    'Counterspell',
    `${workflow.actor.name} has casted ${workflow.item.name}! Do you want to Counterspell it?`,
    { userId },
  );
  if (!selection) return;

  const level = await promptSpellSlotChoice(
    spell.actor!,
    'Counterspell',
    `${workflow.actor.name} is casting ${workflow.item.name}! Choose a slot to Counterspell it.`,
    MIN_SLOT_LEVEL,
  );
  if (!level) return;
  await actorUtils.setReactionUsed(token.actor!);

  const identifier = workflow.item.system.identifier;
  const advantage =
    identifier !== 'counterspell' &&
    identifier !== 'counterspell-alt' &&
    spell.actor!.items.some(
      (i) => i.type === 'spell' && i.system.identifier === identifier,
    );

  const ours = await rollSpellCheck({
    actorUuid: spell.actor!.uuid!,
    ability: spell.system.abilityMod as Ability,
    spellLevel: level,
    advantage,
  });

  const theirs = await rollSpellCheck({
    actorUuid: workflow.actor.uuid,
    ability: workflow.item.system.abilityMod as Ability,
    spellLevel: workflow.castData?.castLevel ?? workflow.item.system.level,
    advantage: false,
  });

  if (!ours || !theirs) return;

  if (ours > theirs) {
    workflow.aborted = true;
    const concentration = workflow.actor!.effects.find(
      (e: ActiveEffect) =>
        e.statuses.has('concentrating') &&
        e.name === `Concentrating: ${workflow.item.name}`,
    );
    if (concentration) await genericUtils.remove(concentration);
    genericUtils.notify(`${workflow.item.name} was countered!`, 'info');
  } else {
    genericUtils.notify('Counterspell failed.', 'info');
  }
};

const macro: CPRMacro = {
  identifier: 'ac55eCounterspell',
  name: 'Spells: Counterspell',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'scenePreambleComplete',
        macro: handle,
        priority: 0,
        distance: COUNTERSPELL_RANGE,
      },
    ],
  },
};

export default macro;
