import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handle: MidiMacroFunction = async ({ trigger: { entity }, workflow }) => {
  if (workflow.item.type !== 'spell') return;
  if (!['con', 'evo'].includes(workflow.item.system.school)) return;
  if (!['save', 'attack', 'damage'].includes(workflow.activity.type)) return;
  const {
    utils: { dialogUtils, socketUtils },
  } = chrisPremades;
  const feat = entity as Item<'feat'>;
  const userId = socketUtils.firstOwner(workflow.actor, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    `Use ${feat.name} to change your spell's school to Illusion?`,
    { userId },
  );
  if (!selection) return;
  workflow.item.system.school = 'ill';
  if (workflow.activity.type === 'save')
    workflow.activity.save.ability = new Set(['int']);
  if (workflow.activity.damage) {
    workflow.activity.damage.parts[0].types = new Set(['psychic']);
  }
};

const handleSummon: MidiMacroFunction = async ({
  trigger: { entity },
  workflow,
}) => {
  if (workflow.item.type !== 'spell') return;
  if (!['con', 'evo'].includes(workflow.item.system.school)) return;
  if (!workflow.summonedCreatures.length) return;
  const {
    utils: { dialogUtils, genericUtils, socketUtils },
  } = chrisPremades;
  const feat = entity as Item<'feat'>;
  const userId = socketUtils.firstOwner(workflow.actor, true);
  const selection = await dialogUtils.confirm(
    feat.name,
    `Use ${feat.name} to change your spell's school to Illusion?`,
    { userId },
  );
  if (!selection) return;
  for (const creature of workflow.summonedCreatures) {
    const halfHPMax = Math.floor(
      (creature.actor as Actor5e).system.attributes.hp.max / 2,
    );
    await genericUtils.update(creature.actor, {
      'system.attributes.hp.max': halfHPMax,
    });
  }
};

const macro: CPRMacro = {
  identifier: 'ac55ePhantasmalSpells',
  name: 'Illusionist: Phantasmal Spells',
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
      {
        pass: 'rollFinished',
        macro: handleSummon,
        priority: 990,
      },
    ],
  },
};

export default macro;
