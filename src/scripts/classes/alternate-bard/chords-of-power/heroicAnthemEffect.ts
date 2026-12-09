import { MidiActiveEffect } from 'chris-premades/macro.js';
import generateConcentrationChordOfPowerEffect from './factories/concentrationChordsEffectFactory.js';

const macro = generateConcentrationChordOfPowerEffect({
  name: 'Heroic Anthem',
});

macro.midi = {
  actor: [
    {
      pass: 'sceneDamageRollComplete',
      macro: async ({ trigger: { entity }, workflow }) => {
        const {
          utils: { effectUtils, workflowUtils },
        } = chrisPremades;
        const effect = entity as MidiActiveEffect;
        if (!effect.flags['alternate-classes-55e']) {
          effect.flags['alternate-classes-55e'] = {};
        }
        // Check if the bonus damage has already been applied for this actor
        // since the last turn of the source actor
        if (!effect.flags['alternate-classes-55e'].macros) {
          effect.flags['alternate-classes-55e'].macros = {
            heroicAnthem: new Set<string>(),
          };
        }
        if (
          effect.flags['alternate-classes-55e']!.macros?.heroicAnthem?.has(
            workflow.actor!.uuid,
          )
        )
          return;
        const actor = (await effectUtils.getOriginItem(effect)).actor;
        const bonusDamage = Math.max(1, actor!.system.abilities.cha.mod);
        await workflowUtils.bonusDamage(workflow, `${bonusDamage}`);
        // Add damaging actor to the set of actors who have already received the
        // bonus damage benefit
        effect.flags['alternate-classes-55e']!.macros!.heroicAnthem!.add(
          workflow.actor!.uuid,
        );
      },
      priority: 0,
      distance: 30,
      disposition: 'ally',
    },
  ],
};

macro.combat!.push({
  pass: 'turnStart',
  macro: async ({ trigger: { entity } }) => {
    const effect = entity as MidiActiveEffect;
    effect.flags['alternate-classes-55e']?.macros?.heroicAnthem?.clear();
  },
  priority: 0,
});

export default macro;
