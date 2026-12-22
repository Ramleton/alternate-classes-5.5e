import { getSpellData } from 'automation/spellUtils.js';
import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const {
    Teleport,
    utils: { actorUtils, dialogUtils, socketUtils },
  } = chrisPremades;
  const feat = entity as Item<'feat'>;
  if (actorUtils.hasUsedReaction(feat.actor!)) return;
  const spellData = getSpellData(feat.actor!);
  const hasLevel2PlusSlot = [2, 3, 4, 5, 6, 7, 8, 9].some(
    (lvl) =>
      (
        spellData[`ac55eSpell${lvl}` as keyof typeof spellData] as {
          value: number;
        }
      ).value > 0,
  );
  if (!feat.system.uses!.value && !hasLevel2PlusSlot) return;
  const userId = socketUtils.firstOwner(workflow.actor, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    'Use your reaction to teleport and cancel the attack?',
    { userId },
  );
  if (!selection) return;
  await runActivity(feat, 'use', []);
  await Teleport.target(token, token, { range: 10 });
  workflow.aborted = true;
};

const macro: CPRMacro = {
  identifier: 'ac55eIllusorySelf',
  name: 'Illusionist: Illusory Self',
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
