import { isWeaponAttack } from 'automation/weaponUtils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { getBardicInspirationDie } from '../../class-features/utils.js';

const handleAttackWithAdvantage: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const feat = entity as Item<'feat'>;
  const actor = feat.actor!;
  const {
    utils: { dialogUtils, socketUtils },
  } = chrisPremades;
  if (workflow.advantage) return;
  if (!isWeaponAttack({ feat, token, workflow })) return;
  const userId = socketUtils.firstOwner(actor, true);
  const selection = await dialogUtils.confirm(
    'Ringing Strikes',
    'Forgo adding your Bardic Inspiration die to the Damage Roll to gain Advantage to hit?',
    { userId },
  );
  if (!selection) return;
  workflow['alternate-classes-55e'].ringingStrikesUsed = true;
  workflow.tracker.advantage.add(feat.name, feat.name);
};

const handleBonusDamage: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  if (workflow['alternate-classes-55e'].ringingStrikesUsed) return;
  const feat = entity as Item<'feat'>;
  if (!isWeaponAttack({ feat, token, workflow })) return;
  const {
    utils: { workflowUtils },
  } = chrisPremades;
  const bardicInspirationDie = getBardicInspirationDie(feat.actor!);
  await workflowUtils.bonusDamage(workflow, `1${bardicInspirationDie.die}`, {
    damageType: 'thunder',
  });
};

const macro: CPRMacro = {
  identifier: 'ac55eRingingStrikes',
  name: 'Skald: Ringing Strikes',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'preAttackRollConfig',
        macro: handleAttackWithAdvantage,
        priority: 0,
      },
      {
        pass: 'damageRollComplete',
        macro: handleBonusDamage,
        priority: 0,
      },
    ],
  },
};

export default macro;
