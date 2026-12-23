import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { isValidDruidSource } from '../../utils.js';

const handleAddNecroticDamage: MidiMacroFunction = async ({ workflow }) => {
  const isDruidSpell =
    workflow.item.type === 'spell' &&
    isValidDruidSource(workflow.item.system.sourceItem);
  if (workflow.activity.type !== 'attack' && !isDruidSpell) return;
  if (!workflow.activity.system.damage) return;
  workflow.activity.system.damage.parts[0].types.add('necrotic');
};

const handleSymbioticColony: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
  ditem,
}) => {
  const {
    utils: { tokenUtils, genericUtils },
  } = chrisPremades;
  const target = workflow.targets.first() as Token;
  if (tokenUtils.getDistance(token, target) > 15) return;
  if (
    ['construct', 'undead'].includes(
      target.actor?.system.details.type.value as string,
    )
  )
    return;
  const necroticDamage = ditem!.damageDetail
    .filter((d) => d.type === 'necrotic')
    .reduce((acc, d) => acc + d.value, 0);
  if (!necroticDamage) return;
  const feat = entity as Item<'feat'>;
  const healAmount = Math.min(
    necroticDamage,
    feat.actor!.classes['alternate-druid'].system.levels,
  );
  await genericUtils.update(feat.actor!, {
    'system.attributes.hp.temp':
      feat.actor!.system.attributes.hp.temp + healAmount,
  });
};

const macro: CPRMacro = {
  identifier: 'ac55eFungalHost',
  name: 'Circle Of Decay: Fungal Host',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'preambleComplete',
        macro: handleAddNecroticDamage,
        priority: 0,
      },
      {
        pass: 'applyDamage',
        macro: handleSymbioticColony,
        priority: 990,
      },
    ],
  },
};

export default macro;
