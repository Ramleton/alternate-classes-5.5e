import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handle: MidiMacroFunction = async ({ trigger: { entity }, workflow }) => {
  if (workflow.item.type !== 'spell') return;
  if (workflow.item.system.school !== 'conjuration') return;
  const feat = entity as Item<'feat'>;
  if (!workflow.summonedCreatures.length) return;
  if (workflow.summonedCreatures.length === 1) {
    return await runActivity(feat, 'heal', workflow.summonedCreatures);
  }
  const {
    utils: { dialogUtils, socketUtils },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.selectTargetDialog(
    feat.name,
    'Choose a summoned creature to gain Temp HP:',
    workflow.summonedCreatures,
    { minAmount: 1, userId },
  );
  if (!selection[0].length) return;
  await runActivity(feat, 'heal', selection[0]);
};

const macro: CPRMacro = {
  identifier: 'ac55eEmpoweredConjuration',
  name: 'Conjurer: Empowered Conjuration',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'rollFinished',
        macro: handle,
        priority: 100,
      },
    ],
  },
};

export default macro;
