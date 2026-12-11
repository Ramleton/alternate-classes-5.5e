import { isWeaponAttack } from 'automation/weaponUtils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { getBardicInspirationDie } from '../../class-features/utils.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  if (workflow['alternate-classes-55e'].ringingStrikesUsed) return;
  const feat = entity as Item<'feat'>;
  if (!feat.system.uses?.value) return;
  if (!isWeaponAttack({ feat, token, workflow })) return;
  const {
    utils: { dialogUtils, genericUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const numDice =
    feat.actor!.system.scale['devious-strike']['bonus-rolls'] ?? 1;
  const selection = dialogUtils.confirm(
    'Devious Strike',
    `Deal bonus damage equal to ${numDice} roll(s) of your Bardic Inspiration die?`,
    { userId },
  );
  if (!selection) return;
  const bardicInspirationDie = getBardicInspirationDie(feat.actor!);
  await workflowUtils.bonusDamage(
    workflow,
    `${numDice}${bardicInspirationDie.die}`,
  );
  await genericUtils.update(feat, { 'system.uses.spent': 1 });
};

const macro: CPRMacro = {
  identifier: 'ac55eDeviousStrike',
  name: 'Conspirator: Devious Strike',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'damageRollComplete',
        macro: handle,
        priority: 0,
      },
    ],
  },
};

export default macro;
