import { Workflow } from '@midi-qol/types/module/Workflow.js';
import { DamageType } from 'types/damage.js';
import {
  addMetamagicHandler,
  MetamagicHandler,
  MetamagicPreCheck,
} from '../class-features/handling/metamagicHandler.js';
import { isFlameSorcerySpell } from '../subclasses/flame-sorcery/utils.js';
import { isOceanicSorcerySpell } from '../subclasses/oceanic-sorcery/utils.js';
import { isStormSorcerySpell } from '../subclasses/storm-sorcery/utils.js';

const OTHER_VALID_ACTIVITY_TYPES = new Set(['attack', 'save']);

const preCheck: MetamagicPreCheck = async ({ workflow }) => {
  if (workflow.activity.type === 'damage') return true;
  return (
    OTHER_VALID_ACTIVITY_TYPES.has(workflow.activity.type) &&
    !!workflow.activity.damage.parts[0]?.types?.size
  );
};

const handle: MetamagicHandler = async ({ feature, workflow }) => {
  const types = workflow.activity.damage.parts[0].types as Set<DamageType>;
  const {
    utils: { dialogUtils, effectUtils, socketUtils, workflowUtils },
  } = chrisPremades;
  let selection: DamageType | undefined = types.first()!;
  if (types.size === 1) {
  } else {
    const userId = socketUtils.firstOwner(workflow.actor, true);
    selection = (await dialogUtils.buttonDialog(
      feature.name,
      'Select a Damage Type',
      [...types.map((t) => [t.capitalize(), t] as [string, string])],
      { userId },
    )) as DamageType | undefined;
    if (!selection) return;
  }
  const effectData = {
    name: `Piercing Spell: ${selection.capitalize()}`,
    icon: feature.img!,
    duration: { seconds: 1 },
    origin: workflow.actor.uuid,
    flags: {
      'chris-premades': {
        effect: {
          noAnimation: true,
        },
      },
    },
    changes: [
      {
        key: 'system.traits.di.value',
        mode: 2,
        value: '-' + selection,
        priority: 0,
      },
      {
        key: 'system.traits.dr.value',
        mode: 2,
        value: selection,
        priority: 0,
      },
    ],
    statuses: [],
  };
  const effects: ActiveEffect[] = [];
  for (const target of workflow.targets) {
    const actorEffectData = effectData;
    if (target.actor!.system.traits.dr.value.find((t) => t === selection))
      actorEffectData.changes.push({
        key: 'system.traits.dr.value',
        mode: 2,
        value: '-' + selection,
        priority: 0,
      });
    effects.push(
      await effectUtils.createEffect(target.actor!, actorEffectData),
    );
  }
  await workflowUtils.addEntityRemoval(workflow, effects);
};

const calculateCost = ({ workflow }: { workflow: Workflow }) => {
  const actorItems = (workflow.actor! as Actor5e).items;
  const hasWildFire = !!actorItems.find(
    (i) => i.system.identifier === 'wild-fire',
  );
  const hasCrushingTide = !!actorItems.find(
    (i) => i.system.identifier === 'crushing-tide',
  );
  const hasInnerTempest = !!actorItems.find(
    (i) => i.system.identifier === 'inner-tempest',
  );
  if (hasWildFire && isFlameSorcerySpell(workflow.item as Item<'spell'>))
    return 0;
  if (hasCrushingTide && isOceanicSorcerySpell(workflow.item as Item<'spell'>))
    return 0;
  if (hasInnerTempest && isStormSorcerySpell(workflow.item as Item<'spell'>))
    return 0;
  return 1;
};

addMetamagicHandler({
  pass: 'preambleComplete',
  cprIdentifier: 'ac55ePiercingSpell',
  exclusive: true,
  preCheck,
  handle,
  cost: calculateCost,
});
