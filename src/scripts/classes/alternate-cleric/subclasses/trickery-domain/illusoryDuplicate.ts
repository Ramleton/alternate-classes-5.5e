import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';

const handleSummon: MidiMacroFunction = async ({
  trigger: { entity, token },
  workflow,
}) => {
  const {
    Summons,
    utils: {
      activityUtils,
      compendiumUtils,
      effectUtils,
      genericUtils,
      itemUtils,
    },
  } = chrisPremades;
  const sourceActor = await compendiumUtils.getActorFromCompendium(
    'alternate-classes-55e.actors',
    'Illusory Duplicate',
  );
  if (!sourceActor) return;
  const feat = entity as Item<'feat'>;
  if (!feat.actor) return;
  const name = `${feat.actor!.name}'s Duplicate`;
  const updates = {
    actor: {
      name,
      prototypeToken: {
        name,
        sight: workflow.actor.prototypeToken.sight,
        width: token.document.width,
        height: token.document.height,
        texture: {
          src: token.document.texture.src,
        },
      },
      img: feat.actor!.img,
    },
    token: {
      name,
      sight: workflow.actor.prototypeToken.sight,
      width: token.document.width,
      height: token.document.height,
      texture: {
        src: token.document.texture.src,
      },
      document: {
        disposition: token.document.disposition,
      },
    },
  };
  const dismiss = activityUtils.getActivityByIdentifier(
    workflow.item,
    'dismiss',
    { strict: true },
  );
  const animation = itemUtils.getConfig(workflow.item, 'animation') ?? 'none';
  const [summonedToken] = await Summons.spawn(
    [sourceActor],
    updates,
    workflow.item,
    token,
    {
      range: 30,
      animation,
      initiativeType: 'follows',
      dismissActivity: dismiss,
      unhideActivities: {
        itemUuid: workflow.item.uuid,
        activityIdentifiers: ['teleport', 'attack', 'dismiss'],
        favorite: true,
      },
    },
  );
  if (!summonedToken) return;
  const applyFilter =
    (itemUtils.getConfig(workflow.item, 'filter') ?? true) &&
    game.modules!.get('tokenmagic')?.active;
  const filter = [
    {
      filterType: 'oldfilm',
      filterId: 'myOldfilm',
      sepia: 0.6,
      noise: 0.2,
      noiseSize: 1.0,
      scratch: 0.8,
      scratchDensity: 0.5,
      scratchWidth: 1.2,
      vignetting: 0.9,
      vignettingAlpha: 0.6,
      vignettingBlur: 0.2,
      animated: {
        seed: {
          active: true,
          animType: 'randomNumber',
          val1: 0,
          val2: 1,
        },
        vignetting: {
          active: true,
          animType: 'syncCosOscillation',
          loopDuration: 2000,
          val1: 0.2,
          val2: 0.4,
        },
      },
    },
    {
      filterType: 'outline',
      filterId: 'oldfilmOutline',
      color: 0x000000,
      thickness: 0,
      zOrder: 61,
    },
    {
      filterType: 'fog',
      filterId: 'myFog',
      color: 0x000000,
      density: 0.65,
      time: 0,
      dimX: 1,
      dimY: 1,
      animated: {
        time: {
          active: true,
          speed: 2.2,
          animType: 'move',
        },
      },
    },
  ];
  if (applyFilter)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await TokenMagic.addFilters((summonedToken as any).object, filter);
  const effect = effectUtils.getEffectByIdentifier(
    summonedToken.actor!,
    'summonedEffect',
  );
  await genericUtils.setFlag(effect!, 'chris-premades', 'macros.midi.actor', [
    ...effect!.flags['chris-premades'].macros.midi.actor,
    'ac55eIllusoryDuplicate',
  ]);
};

const dismiss: MidiMacroFunction = async ({ workflow }) => {
  const {
    utils: { effectUtils, genericUtils },
  } = chrisPremades;
  const duplicateEffect = effectUtils.getEffectByIdentifier(
    workflow.actor,
    'ac55eIllusoryDuplicate',
  );
  if (duplicateEffect) await genericUtils.remove(duplicateEffect);
};

const macro: CPRMacro = {
  identifier: 'ac55eIllusoryDuplicate',
  name: 'Trickery Domain: Illusory Duplicate',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    item: [
      {
        pass: 'rollFinished',
        macro: handleSummon,
        priority: 50,
        activities: ['summon'],
      },
      {
        pass: 'rollFinished',
        macro: dismiss,
        priority: 50,
        activities: ['dismiss'],
      },
    ],
  },
};

export default macro;
