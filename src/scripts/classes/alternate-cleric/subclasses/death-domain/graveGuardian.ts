import { getActivityData } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { SaveActivity } from 'fvtt-types/Activity.js';
import { isValidClericSource } from '../../utils.js';

const handle: MidiMacroFunction = async ({ trigger: { entity }, workflow }) => {
  const feat = entity as Item<'feat'>;
  if (!feat.actor) return;
  const healActivity = workflow.activity;
  if (healActivity.type !== 'heal') return;
  if (!healActivity.healing.types.has('healing')) return;
  if (workflow.item.type !== 'spell') return;
  if (!isValidClericSource(workflow.item.system.sourceItem)) return;
  const undeadTargets = new Set<Token>(
    (workflow.targets as Set<Token>).filter(
      (t) => t.actor!.system.details.type.value === 'undead',
    ),
  );
  if (!undeadTargets.size) return;
  const {
    utils: { workflowUtils },
  } = chrisPremades;
  const remainingTargets = workflow.targets.difference(undeadTargets);
  if (remainingTargets.size) {
    await workflowUtils.updateTargets(workflow, [
      ...remainingTargets,
    ] as Token[]);
  } else {
    workflow.aborted = true;
  }
  let damage = '';
  if (healActivity.healing.custom.enabled) {
    damage = healActivity.healing.custom.formula;
  } else {
    damage = `${healActivity.healing.number}d${healActivity.healing.denomination} + ${healActivity.healing.bonus}`;
  }
  const saveActivity = (await getActivityData(
    feat,
    'save',
  )) as unknown as SaveActivity;
  saveActivity.damage.parts[0].custom.formula = damage;
  await workflowUtils.syntheticActivityDataRoll(
    saveActivity,
    feat,
    feat.actor!,
    [...undeadTargets],
    { consumeResources: true },
  );
};

const macro: CPRMacro = {
  identifier: 'ac55eGraveGuardian',
  name: 'Death Domain: Grave Guardian',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'preItemRoll',
        macro: handle,
        priority: 0,
      },
    ],
  },
};

export default macro;
