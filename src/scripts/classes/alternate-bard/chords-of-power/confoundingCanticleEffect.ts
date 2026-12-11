import { runActivity } from 'automation/utils.js';
import { MidiActiveEffect } from 'chris-premades/macro.js';
import generateConcentrationChordOfPowerEffect from './factories/concentrationChordsEffectFactory.js';

export default generateConcentrationChordOfPowerEffect({
  name: 'Confounding Canticle',
  targetDisposition: 'enemy',
  handleTurnStartNear: async ({ trigger: { entity, target } }) => {
    const effect = entity as MidiActiveEffect;
    const {
      utils: { effectUtils },
    } = chrisPremades;
    const targetEffect = effectUtils.getEffectByIdentifier(
      target!.actor!,
      'ac55eConfoundingCanticleTargetEffect',
    );
    if (targetEffect) return;
    const item = (await effectUtils.getOriginItem(
      effect,
    )) as unknown as Item<'feat'>;
    await runActivity(item, 'save', [target!]);
  },
});
