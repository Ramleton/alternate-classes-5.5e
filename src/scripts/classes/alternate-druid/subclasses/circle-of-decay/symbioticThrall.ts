import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import { NPCDetails } from 'fvtt-types/ConfiguredActor.js';
import { EffectData } from 'types/effects.js';

const handle: MidiMacroFunction = async ({
  trigger: { entity },
  workflow,
  ditem,
}) => {
  if (!ditem || ditem.newHP || !ditem.oldHP) return;
  if (workflow.item.type !== 'spell') return;
  if (
    !ditem.damageDetail
      .filter((d) => d.type === 'necrotic')
      .reduce((acc, d) => acc + d.value, 0)
  )
    return;
  const feat = entity as Item<'feat'>;
  if (!feat.system.uses!.value) return;
  const druidLevel = workflow.actor.classes['alternate-druid'].system.levels;
  const animateDead = feat.actor!.items.find(
    (i) => i.system.identifier === 'animate-dead-alt',
  );
  if (!animateDead) return;
  const effectData: EffectData = {
    name: '',
    icon: feat.img!,
    duration: { seconds: 60 },
    origin: feat.uuid!,
    flags: {
      dae: {
        stackable: 'noneNameOnly',
      },
    },
    changes: [],
    statuses: [],
  };
  const {
    utils: {
      dialogUtils,
      effectUtils,
      genericUtils,
      socketUtils,
      workflowUtils,
    },
  } = chrisPremades;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  workflow.symbioticThralls = new Set<Token>();
  for (const target of workflow.hitTargets as Set<Token>) {
    if ((target.actor!.system.details as NPCDetails).cr > druidLevel) break;
    const selection = await dialogUtils.confirm(
      feat.name,
      `You killed ${target.name} with a CR below your Druid Level. Cast Animate Dead?`,
      { userId },
    );
    if (!selection) break;
    await genericUtils.update(feat, {
      'system.uses.spent': feat.system.uses!.spent + 1,
    });
    await workflowUtils.syntheticItemRoll(animateDead, [target], {
      consumeUsage: false,
      consumeResources: false,
      spellSlot: false,
      userId,
    });
    await genericUtils.update(target.document, {
      disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY,
    });
    await genericUtils.update(target, {
      name: target.name + ' (Fungal Guardian)',
    });
    effectData.name = `${feat.name}: ${target.id}`;
    await effectUtils.createEffect(feat.actor!, effectData, {
      parentEntity: target.document,
      strictlyInterdependent: true,
    });
    workflow.symbioticThralls.add(target);
  }
};

const handleRecoverSpawn: MidiMacroFunction = async ({ workflow }) => {
  if (!workflow.symbioticThralls) return;
  const druidLevel = workflow.actor.classes['alternate-druid'].system.levels;
  const {
    utils: { effectUtils, genericUtils, itemUtils, socketUtils },
  } = chrisPremades;
  const virulentSpores = itemUtils.getItemByIdentifier(
    workflow.actor!,
    'ac55eVirulentSpores',
  ) as Item<'feat'> | undefined;
  let summonMiasmaOfSpores: EffectData | undefined = undefined;
  if (virulentSpores) {
    summonMiasmaOfSpores = {
      name: 'Virulent Spores: Miasma of Spores',
      icon: virulentSpores?.img,
      duration: {},
      origin: workflow.actor.uuid!,
      flags: {
        'chris-premades': {
          macros: {
            combat: ['ac55eSummonMiasmaOfSporesEffect'],
          },
        },
      },
      changes: [],
      statuses: [],
    };
  }
  const userId = socketUtils.firstOwner(workflow.actor, true);
  for (const target of workflow.symbioticThralls) {
    await genericUtils.update(target.actor!, {
      'system.attributes.hp.max': druidLevel * 2,
      'system.attributes.hp.value': druidLevel * 2,
      'system.details.type.value': 'undead',
      name: target.actor!.name + ' (Fungal Guardian)',
      [`ownership.${userId}`]: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER,
    });
    if (summonMiasmaOfSpores)
      await effectUtils.createEffect(target.actor!, summonMiasmaOfSpores, {
        rules: 'modern',
      });
  }
};

const macro: CPRMacro = {
  identifier: 'ac55eSymbioticThrall',
  name: 'Circle of Decay: Symbiotic Thrall',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'applyDamage',
        macro: handle,
        priority: 999,
      },
      {
        pass: 'rollFinished',
        macro: handleRecoverSpawn,
        priority: 0,
      },
    ],
  },
};

export default macro;
