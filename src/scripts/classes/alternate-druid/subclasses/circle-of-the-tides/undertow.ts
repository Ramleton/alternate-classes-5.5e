import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { EffectData } from 'types/effects.js';

const getDisadvantageEffectData = (feat: Item<'feat'>): EffectData => {
  return {
    name: feat.name,
    icon: feat.img!,
    duration: {},
    origin: feat.actor!.uuid!,
    flags: {
      dae: {
        specialDuration: ['isSave'],
      },
    },
    changes: [
      {
        key: 'flags.automated-conditions-5e.save.disadvantage',
        mode: 0,
        value: '1',
        priority: 0,
      },
    ],
    statuses: [],
  } as EffectData;
};

const handle: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const {
    utils: { actorUtils, effectUtils, itemUtils, tokenUtils },
  } = chrisPremades;
  if (
    !effectUtils.getEffectByIdentifier(workflow.actor, 'ac55eTidalAuraEffect')
  )
    return;
  const tidalAuraRadius = (workflow.actor as Actor5e).system.scale[
    'circle-of-the-tides'
  ]['tidal-aura-radius'] as number | undefined;
  if (!tidalAuraRadius) return;
  const nearbyEnemies = tokenUtils.findNearby(token, tidalAuraRadius, 'enemy', {
    includeIncapacitated: false,
    includeToken: false,
  });
  const advSaveEnemies = nearbyEnemies.filter((e) =>
    actorUtils.compareSize(workflow.actor, e.actor!, '<'),
  );
  const feat = entity as Item<'feat'>;
  const effectData = getDisadvantageEffectData(feat);
  for (const target of advSaveEnemies)
    await effectUtils.createEffect(target.actor!, effectData);
  const saveWorkflow = await runActivity(feat, 'save', nearbyEnemies);
  if (
    !saveWorkflow ||
    !itemUtils.getItemByIdentifier(feat.actor!, 'ac55eMasterOfTheWaves')
  )
    return;
  for (const target of saveWorkflow.failedSaves as Set<Token>) {
    await tokenUtils.pushToken(token, target, 15);
  }
};

const handleSaveDisadvantage: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  if (workflow.activity.type !== 'save') return;
  if (workflow.item.type !== 'spell') return;
  if (workflow.item.system.sourceItem !== 'feat:tidal-spells') return;
  const feat = entity as Item<'feat'>;
  const {
    utils: { effectUtils, tokenUtils },
  } = chrisPremades;
  if (!effectUtils.getEffectByIdentifier(feat.actor!, 'ac55eTidalAuraEffect'))
    return;
  const tidalAuraRadius = (feat.actor! as Actor5e).system.scale[
    'circle-of-the-tides'
  ]['tidal-aura-radius'] as number | undefined;
  if (!tidalAuraRadius) return;
  const effectData = getDisadvantageEffectData(feat);
  for (const target of workflow.targets) {
    if (tokenUtils.getDistance(token, workflow.target) > tidalAuraRadius)
      continue;
    await effectUtils.createEffect(target.actor!, effectData);
  }
};

const macro: CPRMacro = {
  identifier: 'ac55eUndertow',
  name: 'Circle of The Tides: Undertow',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'preambleComplete',
        macro: handleSaveDisadvantage,
        priority: 0,
        disposition: 'enemy',
      },
    ],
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
