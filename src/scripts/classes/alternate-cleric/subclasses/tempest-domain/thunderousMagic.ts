import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
  ditem,
}) => {
  if (!ditem) return;
  if (
    !ditem.damageDetails.combinedDamage.some((d) =>
      ['lightning', 'thunder'].includes(d.type),
    )
  )
    return;
  const feat = entity as Item<'feat'>;
  const {
    utils: { actorUtils, dialogUtils, socketUtils, tokenUtils },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const pushTokens: Token[] = [];
  if (!workflow.hitTargets.size) return;
  if (workflow.hitTargets.size === 1) {
    const selection = await dialogUtils.confirm(
      feat.name,
      'Do you want to push the target away from you?',
      { userId },
    );
    if (selection) pushTokens.push(workflow.hitTargets.first() as Token);
  } else {
    const selection = await dialogUtils.selectTargetDialog(
      feat.name,
      'Which targets do you want to push?',
      [...workflow.hitTargets] as Token[],
      { type: 'multiple', userId, skipDeadAndUnconscious: true },
    );
    if (!selection[0].length) return;
    pushTokens.unshift(selection[0]);
  }
  const pushDistance = feat.actor!.system.scale['thunderous-magic'][
    'push-distance'
  ] as number;
  for (const target of pushTokens) {
    const ray = new foundry.canvas.geometry.Ray(token.center, target.center);
    if (!ray.distance) return 0;
    const targetSize = actorUtils.getSize(target.actor!, false);
    const divisor = Math.max(1, targetSize - 2);
    await tokenUtils.moveTokenAlongRay(target, ray, pushDistance / divisor);
  }
};

const macro: CPRMacro = {
  identifier: 'ac55eThunderousMagic',
  name: 'Tempest Domain: Thunderous Magic',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'applyDamage',
        macro: handle,
        priority: 100,
      },
    ],
  },
};

export default macro;
