import { isWeaponAttack } from 'automation/weaponUtils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import {
  getBardicInspirationDie,
  getRemainingBardicInspiration,
} from '../../class-features/utils.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  if (workflow['alternate-classes-55e'].ringingStrikesUsed) return;
  const feat = entity as Item<'feat'>;
  if (!isWeaponAttack({ feat, token, workflow })) return;
  const {
    utils: { dialogUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  if (!getRemainingBardicInspiration(feat.actor!)) return;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = dialogUtils.confirm(
    'Psychic Assault',
    'Spend a Bardic Inspiration to add 2 rolls of your Bardic Inspiration die to the damage?',
    { userId },
  );
  if (!selection) return;
  const bardicInspirationDie = getBardicInspirationDie(feat.actor!);
  await workflowUtils.bonusDamage(workflow, `2${bardicInspirationDie.die}`, {
    damageType: 'psychic',
  });
};

const macro: CPRMacro = {
  identifier: 'ac55ePsychicAssault',
  name: 'Conspirator: Psychic Assault',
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
