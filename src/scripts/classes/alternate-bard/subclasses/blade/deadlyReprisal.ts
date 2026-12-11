import {
  getMeleeWeaponsInRange,
  isMeleeWeaponAttack,
} from 'automation/weaponUtils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { EffectData } from 'types/effects.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const feat = entity as Item<'feat'>;
  if (!isMeleeWeaponAttack({ feat, token, workflow })) return;
  const {
    utils: {
      actorUtils,
      dialogUtils,
      effectUtils,
      socketUtils,
      tokenUtils,
      workflowUtils,
    },
  } = chrisPremades;
  if (actorUtils.hasUsedReaction(feat.actor!)) return;
  if (!tokenUtils.canSee(token, workflow.token!)) return;
  const validWeapons = getMeleeWeaponsInRange(token, workflow.token!);
  if (!validWeapons.length) return;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.confirm(
    'Deadly Reprisal',
    'A creature you can see hits you with a melee weapon attack. Use your reaction to strike back?',
    { userId },
  );
  if (!selection) return;
  let selectedWeapon: Item<'weapon'> | undefined;
  if (validWeapons.length === 1) {
    selectedWeapon = validWeapons[0];
  } else {
    selectedWeapon = (await dialogUtils.selectDocumentDialog(
      'Deadly Reprisal: Select Weapon',
      'Select a weapon to use',
      validWeapons,
    )) as Item<'weapon'> | undefined;
    if (!selectedWeapon) return;
  }
  const effectData: EffectData = {
    name: 'Deadly Reprisal: Advantage',
    icon: feat.img!,
    duration: { seconds: 1 },
    origin: feat.uuid!,
    flags: {
      dae: {
        specialDuration: ['1Attack'],
      },
    },
    changes: [
      {
        key: 'flags.automated-conditions-5e.attack.advantage',
        mode: 0,
        value: 'once;',
        priority: 0,
      },
    ],
    statuses: [],
  };
  await effectUtils.createEffect(feat.actor!, effectData);
  await workflowUtils.syntheticItemDataRoll(selectedWeapon, feat.actor!, [
    workflow.token!,
  ]);
  await actorUtils.setReactionUsed(feat.actor!);
};

const macro: CPRMacro = {
  identifier: 'ac55eDeadlyReprisal',
  name: 'Blade: Deadly Reprisal',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'targetAttackRollComplete',
        macro: handle,
        priority: 0,
      },
    ],
  },
};

export default macro;
