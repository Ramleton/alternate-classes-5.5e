import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { HealActivity } from 'fvtt-types/Activity.js';
import { isValidDruidSource } from '../../utils.js';

const handle: MidiMacroFunction = async ({ trigger: { token }, workflow }) => {
  if (workflow.item.type !== 'spell') return;
  if (workflow.activity.type !== 'heal') return;
  if (!isValidDruidSource(workflow.item.system.sourceItem)) return;
  if (!(workflow.activity as HealActivity).healing.types.includes('healing'))
    return;
  const {
    utils: { dialogUtils, itemUtils, socketUtils, tokenUtils },
  } = chrisPremades;
  const tidalAuraRadius = (workflow.actor as Actor5e).system.scale[
    'circle-of-the-tides'
  ]['tidal-aura-radius'] as number | undefined;
  if (!tidalAuraRadius) return;
  const nearbyTargets = tokenUtils.findNearby(token, tidalAuraRadius, 'ally', {
    includeIncapacitated: true,
    includeToken: true,
  });
  if (!nearbyTargets.length) return;
  const tidalAura = itemUtils.getItemByIdentifier(
    workflow.actor,
    'ac55eTidalAura',
  ) as Item<'feat'> | undefined;
  if (!tidalAura) return;
  if (nearbyTargets.length === 1)
    return await runActivity(tidalAura, 'heal', [nearbyTargets[0]]);
  const userId = socketUtils.firstOwner(workflow.actor, true);
  const selectedTarget = await dialogUtils.selectTargetDialog(
    tidalAura.name,
    'Select a target to heal',
    nearbyTargets,
    {
      userId,
      skipDeadAndUnconscious: false,
    },
  );
  if (!selectedTarget || !selectedTarget[0].length) return;
  await runActivity(tidalAura, 'heal', [selectedTarget[0]]);
};

const macro: CPRMacro = {
  identifier: 'ac55eTidalAura',
  name: 'Circle of The Tides: Tidal Aura',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    item: [
      {
        pass: 'rollFinished',
        macro: handle,
        priority: 0,
        activities: ['use'],
      },
    ],
  },
};

export default macro;
