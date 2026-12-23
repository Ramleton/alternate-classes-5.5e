import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { isValidDruidSource } from '../../utils.js';

const handleAddNecroticDamage: MidiMacroFunction = async ({ workflow }) => {
  const isDruidSpell =
    workflow.item.type === 'spell' &&
    isValidDruidSource(workflow.item.system.sourceItem);
  if (workflow.activity.type !== 'attack' && !isDruidSpell) return;
  if (!workflow.activity.damage) return;
  if (workflow.activity.damage.parts[0].types.has('necrotic')) return;
  workflow.activity.damage.parts[0].types.add('necrotic');
};

const handleSymbioticColony: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
  ditem,
}) => {
  const {
    utils: { effectUtils, genericUtils, itemUtils, tokenUtils },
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
  const effect = effectUtils.getEffectByIdentifier(
    feat.actor!,
    'ac55eFungalGuardian',
  );
  const druidLevel = feat.actor!.classes['alternate-druid'].system.levels;
  const newTempHP = effect
    ? Math.min(
        2 * druidLevel,
        feat.actor!.system.attributes.hp.temp + necroticDamage,
      )
    : necroticDamage;
  const elderColony = itemUtils.getItemByIdentifier(
    feat.actor!,
    'ac55eElderColony',
  );
  if (elderColony && feat.actor!.system.attributes.hp.pct < 50)
    return await genericUtils.update(feat.actor!, {
      'system.attributes.hp.value': newTempHP,
    });
  await genericUtils.update(feat.actor!, {
    'system.attributes.hp.temp': newTempHP,
  });
};

const macro: CPRMacro = {
  identifier: 'ac55eFungalHost',
  name: 'Circle of Decay: Fungal Host',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'postAttackRoll',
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
