import { getSpellData, promptSpellSlotChoice } from 'automation/spellUtils.js';
import {
  getMeleeWeaponsInRange,
  isMeleeWeaponAttack,
} from 'automation/weaponUtils.js';
import CPRMacro, {
  MidiActiveEffect,
  MidiMacroFunction,
} from 'chris-premades/macro.js';
import { DamageType } from 'types/damage.js';
import { isValidWizardSource } from '../../utils.js';

interface DamageActivity {
  damage?: { parts: { types: Set<DamageType> }[] };
}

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

const getDamageTypesOfWizardSpells = (actor: Actor5e): DamageType[] => {
  const wizardSpells = actor.items.filter(
    (i) =>
      i.type === 'spell' &&
      isValidWizardSource((i as Item<'spell'>).system.sourceItem),
  ) as Item<'spell'>[];
  return [
    ...new Set(
      wizardSpells
        .map((spell) =>
          (
            (spell.system.activities?.contents ?? []) as DamageActivity[]
          ).flatMap((activity) =>
            (activity.damage?.parts ?? []).flatMap((part) => [...part.types]),
          ),
        )
        .flat(),
    ),
  ];
};

const handleMasterOfSpellAndSword: MidiMacroFunction = async ({
  trigger: { entity },
  workflow,
}) => {
  const effect = entity as MidiActiveEffect;
  const actor = effect.parent! as Actor5e;
  if (!actor) return;
  const {
    utils: { itemUtils, dialogUtils, genericUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  const masterOfSpellAndSword = itemUtils.getItemByIdentifier(
    actor,
    'ac55eMasterOfSpellAndSword',
  ) as Item<'feat'> | undefined;
  if (!masterOfSpellAndSword) return;
  await genericUtils.unsetFlag(effect, 'alternate-classes-55e', 'damageType');
  const damageTypes = getDamageTypesOfWizardSpells(actor);
  if (!damageTypes.length) return;
  let selection: DamageType = damageTypes[0];
  if (damageTypes.length > 1) {
    const userId = socketUtils.firstOwner(actor, true);
    selection = (await dialogUtils.buttonDialog(
      'Master of Spell & Sword',
      'Select a Damage Type',
      damageTypes.map((d) => [d, d]),
      { userId },
    )) as DamageType;
    if (!selection) return;
  }
  await workflowUtils.bonusDamage(workflow, '1d8', {
    damageType: selection,
  });
  await genericUtils.setFlag(
    effect,
    'alternate-classes-55e',
    'damageType',
    selection,
  );
};

const handleDancingSmite: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const effect = entity as MidiActiveEffect;
  const actor = effect.parent! as Actor5e;
  if (!actor) return;
  const {
    utils: { itemUtils, dialogUtils, genericUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  const dancingSmite = itemUtils.getItemByIdentifier(
    actor,
    'ac55eDancingSmite',
  ) as Item<'feat'> | undefined;
  if (!dancingSmite || !dancingSmite.system.uses!.value) return;
  if (!isMeleeWeaponAttack({ feat: dancingSmite, token, workflow })) return;
  const spellData = getSpellData(actor);
  if (!spellData.hasSpellSlots) return;
  let selection = effect.flags['alternate-classes-55e']!.damageType;
  if (!selection) {
    const damageTypes = getDamageTypesOfWizardSpells(actor);
    if (!damageTypes.length) return;
    selection = damageTypes[0];
    if (damageTypes.length > 1) {
      const userId = socketUtils.firstOwner(actor, true);
      selection = (await dialogUtils.buttonDialog(
        'Dancing Smite',
        'Select a Damage Type',
        damageTypes.map((d) => [d, d]),
        { userId },
      )) as DamageType;
      if (!selection) return;
    }
  }
  const slotLevel = await promptSpellSlotChoice(
    actor,
    'Dancing Smite',
    'Spend a Spell Slot to deal extra damage?',
  );
  if (!slotLevel) return;
  await workflowUtils.bonusDamage(workflow, `${Math.min(5, slotLevel)}d8`, {
    damageType: selection,
  });
  await genericUtils.update(dancingSmite, { 'system.uses.spent': 1 });
};

const handleSingingReprisal: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
  ditem,
}) => {
  const effect = entity as MidiActiveEffect;
  const actor = effect.parent as Actor5e;
  const {
    utils: { dialogUtils, itemUtils, rollUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  const singingReprisal = itemUtils.getItemByIdentifier(
    actor,
    'ac55eSingingReprisal',
  );
  if (!singingReprisal) return;
  const slotLevel = await promptSpellSlotChoice(
    actor,
    'Singing Reprisal',
    'Spend a Spell Slot to reduce the damage?',
  );
  const damageReduction = await rollUtils.rollDice(`${slotLevel}d10`, {
    chatMessage: true,
  });
  workflowUtils.modifyDamageAppliedFlat(ditem!, -damageReduction.total);
  if (ditem!.totalDamage) return;
  const meleeWeapons = getMeleeWeaponsInRange(token, workflow.token!);
  if (!meleeWeapons.length) return;
  const userId = socketUtils.firstOwner(actor, true);
  let selection = meleeWeapons[0];
  if (meleeWeapons.length > 1) {
    selection = await dialogUtils.selectDocumentDialog(
      'Singing Reprisal',
      'Select a melee weapon to strike your attacker with',
      meleeWeapons,
      { userId },
    );
    if (!selection) return;
  }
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
      {
        pass: 'damageRollComplete',
        macro: handleDancingSmite,
        priority: 100,
      },
      {
        pass: 'damageRollComplete',
        macro: handleMasterOfSpellAndSword,
        priority: 99,
      },
      {
        pass: 'targetApplyDamage',
        macro: handleSingingReprisal,
        priority: 100,
      },
    ],
  },
};

export default macro;
