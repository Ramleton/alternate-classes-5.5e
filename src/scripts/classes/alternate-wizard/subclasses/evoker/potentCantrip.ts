import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handle: MidiMacroFunction = async ({ workflow }) => {
  if (workflow.item.type !== 'spell') return;
  if (workflow.spellLevel !== 0) return;
  if (workflow.item.system.school !== 'evo') return;
  if (workflow.activity.type !== 'save') return;
  workflow.activity.damage.onSave = 'half';
};

const macro: CPRMacro = {
  identifier: 'ac55ePotentCantrip',
  name: 'Evoker: Potent Cantrip',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'preambleComplete',
        macro: handle,
        priority: 0,
      },
    ],
  },
};

export default macro;
