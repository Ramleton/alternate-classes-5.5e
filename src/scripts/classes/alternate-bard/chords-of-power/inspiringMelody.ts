import { getActivityData } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { HealActivity } from 'fvtt-types/Activity.js';
import {
  getBardicInspiration,
  getBardicInspirationDie,
  getRemainingBardicInspiration,
  spendBardicInspiration,
} from '../class-features/utils.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const {
    utils: { dialogUtils, genericUtils, tokenUtils, workflowUtils },
  } = chrisPremades;

  const bard = workflow.actor! as Actor5e;
  const bardicInspiration = getBardicInspiration(bard);

  if (!bardicInspiration) {
    return genericUtils.notify('Bardic Inspiration feature not found', 'error');
  }

  const remainingUses = getRemainingBardicInspiration(bard);
  if (remainingUses <= 0) {
    return genericUtils.notify('No Bardic Inspiration uses remaining', 'warn');
  }

  const feat = entity as Item<'feat'>;
  const die = getBardicInspirationDie(feat.actor!);

  const nearbyTokens = tokenUtils
    .findNearby(token, 30, 'any', {
      includeIncapacitated: true,
      includeToken: true,
    })
    // Retain only the tokens of actors who have less temp HP than they'd be given
    .filter((t) => t.actor!.system.attributes.hp.temp < die.faces);

  if (nearbyTokens.length === 0) {
    return genericUtils.notify('No viable targets within 30 feet', 'warn');
  }

  // Prompt for selection (limited by remaining uses)
  const maxSelectable = Math.min(nearbyTokens.length, remainingUses);

  const selection = (await dialogUtils.selectTargetDialog(
    'Inspiring Melody',
    `Select up to ${maxSelectable} targets within 30 feet. Spend 1 Bardic Inspiration per target.`,
    nearbyTokens,
    {
      type: 'multiple',
      maxAmount: maxSelectable,
      minAmount: 1,
      skipDeadAndUnconscious: false,
    },
  )) as [Token[], boolean];

  if (!selection || !selection[0].length) return;

  const selectedTokens = selection[0];

  // Get the heal activity from the inspiringMelody item
  const healActivity = (await getActivityData(feat, 'heal')) as HealActivity;

  if (!healActivity) {
    return genericUtils.notify(
      'Heal activity not found on Inspiring Melody',
      'error',
    );
  }

  // Modify the healing amount.
  healActivity.healing.custom.formula = `${die.faces}`;

  // Execute the activity
  await workflowUtils.syntheticActivityDataRoll(
    healActivity,
    feat,
    feat.actor!,
    selectedTokens,
  );

  await spendBardicInspiration(feat.actor!, selectedTokens.length);
};

const macro: CPRMacro = {
  identifier: 'ac55eInspiringMelody',
  name: 'Inspiring Melody',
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
