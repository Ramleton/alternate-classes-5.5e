import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { isValidClericSource } from '../../utils.js';

const handle: MidiMacroFunction = async ({ trigger: { entity }, workflow }) => {
  const feat = entity as Item<'feat'>;
  if (!feat.actor) return;
  const healActivity = workflow.activity;
  if (healActivity.type !== 'heal') return;
  if (!healActivity.healing.types.has('healing')) return;
  if (workflow.item.type !== 'spell') return;
  if (!isValidClericSource(workflow.item.system.sourceItem)) return;
  const {
    utils: { workflowUtils },
  } = chrisPremades;
  const spellLevel = workflow.castData.castLevel;
  await workflowUtils.bonusDamage(workflow, `${2 * spellLevel}`);
};

const macro: CPRMacro = {
  identifier: 'ac55eDiscipleOfLife',
  name: 'Life Domain: Disciple of Life',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'damageRollComplete',
        macro: handle,
        priority: 50,
      },
    ],
  },
};

export default macro;
