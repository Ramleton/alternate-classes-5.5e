import macros from './scripts/injectedMacros.js';

Hooks.once('init', () => {
  // Adds the class feature types from LaserLlama's Alternate Classes
  CONFIG.DND5E.featureTypes.class.subtypes.knack = 'Knack';
  CONFIG.DND5E.featureTypes.class.subtypes.deviousExploit = 'Devious Exploit';
  CONFIG.DND5E.featureTypes.class.subtypes.savageExploit = 'Savage Exploit';
  CONFIG.DND5E.featureTypes.class.subtypes.martialExploit = 'Martial Exploit';
  CONFIG.DND5E.featureTypes.class.subtypes.mysticTechnique = 'Mystic Technique';
  CONFIG.DND5E.featureTypes.class.subtypes.enchantedShot = 'Enchanted Shot';
  CONFIG.DND5E.featureTypes.class.subtypes.chordOfPower = 'Chord of Power';
  CONFIG.DND5E.featureTypes.class.subtypes.primalSurge = 'Primal Surge';
  console.log('Alternate Classes 5e | Initialized class feature types');

  CONFIG.DND5E.abilityActivationTypes.onHit = {
    label: 'DND5E.ACTIVATION.Type.OnHit.Label',
    header: 'DND5E.ACTIVATION.Type.OnHit.Header',
    group: 'DND5E.ACTIVATION.Category.AltClasses',
  };
  CONFIG.DND5E.abilityActivationTypes.oneAttack = {
    label: 'DND5E.ACTIVATION.Type.OneAttack.Label',
    header: 'DND5E.ACTIVATION.Type.OneAttack.Header',
    group: 'DND5E.ACTIVATION.Category.AltClasses',
  };
  console.log('Alternate Classes 5e | Initialized ability activation types');
  CONFIG.DND5E.activityActivationTypes.onHit = {
    label: 'DND5E.ACTIVATION.Type.OnHit.Label',
    header: 'DND5E.ACTIVATION.Type.OnHit.Header',
    group: 'DND5E.ACTIVATION.Category.AltClasses',
  };
  CONFIG.DND5E.activityActivationTypes.oneAttack = {
    label: 'DND5E.ACTIVATION.Type.OneAttack.Label',
    header: 'DND5E.ACTIVATION.Type.OneAttack.Header',
    group: 'DND5E.ACTIVATION.Category.AltClasses',
  };
  console.log('Alternate Classes 5e | Initialized activity activation types');

  CONFIG.DND5E.actorSizes.dm = {
    abbreviation: 'Dm',
    capacityMultiplier: 0.25,
    hitDie: 1,
    label: 'Diminutive',
    numerical: -1,
    token: 0.25,
  };

  class AC55ePactMagicSpellcasting
    extends dnd5e.dataModels.spellcasting.SingleLevelSpellcasting
  {
    /** @override */
    // eslint-disable-next-line @typescript-eslint/class-literal-property-style
    static get TYPE() {
      return 'ac55ePact';
    }
  }

  dnd5e.dataModels.spellcasting.SpellcastingModel.TYPES.ac55ePact =
    AC55ePactMagicSpellcasting;

  CONFIG.DND5E.spellcasting.ac55ePact = {
    label: 'Pact Magic',
    type: 'single',
    order: 12,
    cantrips: true,
    prepares: false,
    img: 'icons/magic/air/air-smoke-casting.webp',
    progression: {
      ac55ePact: {
        label: 'Pact Magic (AC55e)',
        divisor: 1,
        roundUp: true,
      },
    },
    exclusive: {
      slots: false,
      spells: false,
    },
    table: {
      2: { slots: 2, level: 1 },
      3: { slots: 2, level: 2 },
      5: { slots: 2, level: 3 },
      7: { slots: 2, level: 4 },
      9: { slots: 2, level: 5 },
      11: { slots: 3, level: 5 },
      17: { slots: 4, level: 5 },
    },
  };

  console.log('Alternate Classes 5e | Initialized Pact Magic Spellcasting');

  class WuJenSpellcasting
    extends dnd5e.dataModels.spellcasting.SingleLevelSpellcasting
  {
    /** @override */
    // eslint-disable-next-line @typescript-eslint/class-literal-property-style
    static get TYPE() {
      return 'wuJen';
    }
  }

  dnd5e.dataModels.spellcasting.SpellcastingModel.TYPES.wuJen =
    WuJenSpellcasting;

  // Add the Wu Jen Spellcasting type
  CONFIG.DND5E.spellcasting.wuJen = {
    label: 'Wu Jen Spellcasting',
    type: 'single',
    order: 15,
    cantrips: true,
    prepares: false,
    img: 'icons/magic/air/air-smoke-casting.webp',
    table: {
      3: { slots: 1, level: 1 },
      4: { slots: 2, level: 1 },
      7: { slots: 2, level: 2 },
      13: { slots: 2, level: 3 },
      19: { slots: 2, level: 4 },
    },
    progression: {
      wuJen: {
        label: 'Wu Jen Spellcasting',
        divisor: 1,
        roundUp: true,
      },
    },
    exclusive: {
      slots: false,
      spells: false,
    },
  };
  console.log('Alternate Classes 5e | Initialized Wu Jen Spellcasting');

  CONFIG.DND5E.spellcasting.spell.progression = {
    ...CONFIG.DND5E.spellcasting.spell.progression,
    ac55eHalf: {
      label: 'Half Caster (AC55e)',
      divisor: 2,
      roundUp: false,
    },
    ac55eThird: {
      label: 'Third Caster (AC55e)',
      divisor: 3,
      roundUp: false,
    },
  };

  console.log(
    'Alternate Classes 5e | Initialized Alternate Classes Spellcasting',
  );

  class AltSorcererSpellcasting
    extends dnd5e.dataModels.spellcasting.MultiLevelSpellcasting
  {
    /** @override */
    // eslint-disable-next-line @typescript-eslint/class-literal-property-style
    static get TYPE() {
      return 'altSorcerer';
    }
  }

  dnd5e.dataModels.spellcasting.SpellcastingModel.TYPES.altSorcerer =
    AltSorcererSpellcasting;

  CONFIG.DND5E.spellcasting.altSorcerer = {
    label: 'Alternate Sorcerer',
    type: 'multi',
    order: 15,
    cantrips: true,
    prepares: false,
    img: 'icons/magic/air/air-smoke-casting.webp',
    table: [
      [1],
      [1],
      [1, 1],
      [1, 1],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    progression: {
      altSorcerer: {
        label: 'Alternate Sorcerer',
        divisor: 1,
        roundUp: true,
      },
    },
    exclusive: {
      slots: true,
      spells: false,
    },
  };
  console.log(
    'Alternate Classes 5e | Initialized Alternate Sorcerer Spellcasting',
  );

  /**
   * Add Rest Recovery for Alternate Classes Spellcasting Types
   */
  CONFIG.DND5E.restTypes.short.recoverSpellSlotTypes.add('ac55ePact');
  CONFIG.DND5E.restTypes.long.recoverSpellSlotTypes.add('ac55ePact');
  CONFIG.DND5E.restTypes.short.recoverSpellSlotTypes.add('wuJen');
  CONFIG.DND5E.restTypes.long.recoverSpellSlotTypes.add('wuJen');
  CONFIG.DND5E.restTypes.long.recoverSpellSlotTypes.add('altSorcerer');
  // CONFIG.DND5E.restTypes.long.recoverSpellSlotTypes.add('ac55eSpell');
  console.log(
    'Alternate Classes 5e | \
    Initialized rest recovery for Alternate Classes spellcasting types',
  );

  CONFIG.DND5E.armorClasses.ac55eArmorOfShadowsIntelligence = {
    label: 'Armor of Shadows: Intelligence',
    formula: '10 + @abilities.int.mod + @abilities.dex.mod',
  };
  CONFIG.DND5E.armorClasses.ac55eArmorOfShadowsWisdom = {
    label: 'Armor of Shadows: Wisdom',
    formula: '10 + @abilities.wis.mod + @abilities.dex.mod',
  };
  CONFIG.DND5E.armorClasses.ac55eArmorOfShadowsCharisma = {
    label: 'Armor of Shadows: Charisma',
    formula: '10 + @abilities.cha.mod + @abilities.dex.mod',
  };

  CONFIG.DND5E.armorClasses.ac55eCharismaAC = {
    label: 'Charisma AC',
    formula: '@attributes.ac.armor + @abilities.cha.mod',
  };

  CONFIG.DND5E.armorClasses.ac55eMonasticAC = {
    label: 'Monastic AC',
    formula: '10 + @abilities.wis.mod + @abilities.dex.mod',
  };

  CONFIG.DND5E.armorClasses.ac55eCharismaMediumAC = {
    label: 'Charisma Medium AC',
    formula: '@attributes.ac.armor + max(2, @abilities.cha.mod)',
  };

  CONFIG.DND5E.armorClasses.ac55eDraconicResilience = {
    label: '(AC55e) Draconic Resilience',
    formula: '10 + @abilities.cha.mod + @abilities.dex.mod',
  };

  CONFIG.DND5E.armorClasses.ac55eEarthenForm = {
    label: 'Earthen Form',
    formula: '10 + @abilities.con.mod + @abilities.cha.mod',
  };

  if (!game.modules) return;
  /**
   * API for Alternate Classes 5e
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (game.modules.get('alternate-classes-55e') as any).api = {
    isMartialArtsAttack: function ({ workflow }) {
      const {
        utils: { itemUtils, workflowUtils },
      } = chrisPremades;
      if (!workflowUtils.isAttackType(workflow, 'attack')) return false;
      const signatureWeapon = itemUtils.getEffectByIdentifier(
        workflow.item,
        'ac55eSignatureWeapon',
      );
      if (signatureWeapon) return true;
      const martialArts = itemUtils.getEffectByIdentifier(
        workflow.item,
        'ac55eMartialArtsEnchantment',
      );
      if (!martialArts) return false;
      return true;
    },

    isMeleeMartialArtsAttack: function ({ workflow }) {
      const {
        utils: { workflowUtils },
      } = chrisPremades;
      const radiantBolt =
        workflow.item?.flags?.['chris-premades']?.info?.identifier ===
        'ac55eRadiantBolt';
      if (radiantBolt) return true;
      if (workflowUtils.getActionType(workflow) !== 'mwak') return false;
      return (
        (
          game.modules
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .get('alternate-classes-55e') as any
        ).api.isMartialArtsAttack({ workflow })
      );
    },

    getAlternateMartialExploits: function (actor) {
      const {
        utils: { itemUtils },
      } = chrisPremades;
      const martialExploits = itemUtils.getItemByIdentifier(
        actor,
        'martialExploits',
      );
      const savageExploits = itemUtils.getItemByIdentifier(
        actor,
        'savageExploits',
      );
      const deviousExploits = itemUtils.getItemByIdentifier(
        actor,
        'deviousExploits',
      );
      return {
        martialExploits,
        savageExploits,
        deviousExploits,
      };
    },

    alternateMartialExploitMulticlassingTable: [
      { totalLevel: 1, exploitDie: 'd4', exploitDice: 2 },
      { totalLevel: 2, exploitDie: 'd4', exploitDice: 2 },
      { totalLevel: 3, exploitDie: 'd4', exploitDice: 2 },
      { totalLevel: 4, exploitDie: 'd4', exploitDice: 2 },
      { totalLevel: 5, exploitDie: 'd6', exploitDice: 3 },
      { totalLevel: 6, exploitDie: 'd6', exploitDice: 3 },
      { totalLevel: 7, exploitDie: 'd6', exploitDice: 3 },
      { totalLevel: 8, exploitDie: 'd6', exploitDice: 3 },
      { totalLevel: 9, exploitDie: 'd6', exploitDice: 3 },
      { totalLevel: 10, exploitDie: 'd6', exploitDice: 3 },
      { totalLevel: 11, exploitDie: 'd8', exploitDice: 4 },
      { totalLevel: 12, exploitDie: 'd8', exploitDice: 4 },
      { totalLevel: 13, exploitDie: 'd8', exploitDice: 4 },
      { totalLevel: 14, exploitDie: 'd8', exploitDice: 4 },
      { totalLevel: 15, exploitDie: 'd8', exploitDice: 4 },
      { totalLevel: 16, exploitDie: 'd8', exploitDice: 4 },
      { totalLevel: 17, exploitDie: 'd10', exploitDice: 5 },
      { totalLevel: 18, exploitDie: 'd10', exploitDice: 5 },
      { totalLevel: 19, exploitDie: 'd10', exploitDice: 5 },
      { totalLevel: 20, exploitDie: 'd10', exploitDice: 5 },
    ],

    macroPassToExploit: {
      attackRollComplete: [
        'arresting-strike',
        'disarm',
        'ruthless-strike',
        'sweeping-strike',
        'concussive-blow',
        'crippling-strike',
        'rending-strike',
        'disorienting-blow',
        'staggering-blow',
      ],
      postAttackRoll: ['precision-strike', 'martial-focus'],
      targetAttackRollComplete: ['riposte', 'redirect'],
      targetApplyDamage: ['mythic-resilience', 'unbreakable'],
      targetDamageRollComplete: ['shield-impact'],
    },

    exploitTypes: ['martialExploit', 'savageExploit', 'deviousExploit'],

    altMartialExploitsToDegrees: {
      // 1st Degree Exploits
      'arresting-strike': 1,
      'brace-up': 1,
      disarm: 1,
      'feat-of-strength': 1,
      feint: 1,
      'first-aid': 1,
      'heroic-fortitude': 1,
      hurl: 1,
      'imposing-presence': 1,
      'mighty-leap': 1,
      'mighty-thrust': 1,
      parry: 1,
      'precision-strike': 1,
      riposte: 1,
      'ruthless-strike': 1,
      'shield-impact': 1,
      'skilled-rider': 1,
      'sweeping-strike': 1,
      // 2nd Degree Exploits
      'blinding-debris': 2,
      'concussive-blow': 2,
      'crippling-strike': 2,
      'defensive-stance': 2,
      'heroic-will': 2,
      'honor-duel': 2,
      'martial-focus': 2,
      'menacing-shout': 2,
      redirect: 2,
      'rending-strike': 2,
      volley: 2,
      'whirlwind-strike': 2,
      // 3rd Degree Exploits
      'disorienting-blow': 3,
      'heroic-focus': 3,
      'mighty-shot': 3,
      'mythic-athleticism': 3,
      'mythic-resilience': 3,
      'war-cry': 3,
      // 4th Degree Exploits
      'expert-focus': 4,
      'fluid-movements': 4,
      'quick-draw': 4,
      'staggering-blow': 4,
      unbreakable: 4,
      // 5th Degree Exploits
      'steel-wind-slash': 5,
      'storm-of-arrows': 5,
    },

    alternateMartialExploitMulticlassingValues: function (totalLevel) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (game.modules.get('alternate-classes-55e') as any).api
        .alternateMartialExploitMulticlassingTable[totalLevel - 1];
    },

    getAltMartialExploitDieForMulticlassLevel: function (totalLevel) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const formula = (game.modules.get('alternate-classes-55e') as any).api
        .alternateMartialExploitMulticlassingTable[totalLevel - 1].exploitDie;
      return { faces: Number.fromString(formula.replace('d', '')), formula };
    },

    getAltMartialMCTotalLevel: function (actor) {
      const fighterLevels =
        actor.items.filter(
          (item) => item.system.identifier === 'alternate-fighter',
        )[0]?.system?.levels || 0;
      const barbarianLevels =
        actor.items.filter(
          (item) => item.system.identifier === 'alternate-barbarian',
        )[0]?.system?.levels || 0;
      const rogueLevels =
        actor.items.filter(
          (item) => item.system.identifier === 'alternate-rogue',
        )[0]?.system?.levels || 0;
      const multiclassingLevel = fighterLevels + barbarianLevels + rogueLevels;
      return multiclassingLevel;
    },

    getAltMartialMCExploitsRemaining: function (totalLevel) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (game.modules.get('alternate-classes-55e') as any).api
        .alternateMartialExploitMulticlassingTable[totalLevel - 1].exploitDice;
    },

    _spendAltFighterMartialSuperiority: async function (item) {
      const {
        utils: { itemUtils, genericUtils },
      } = chrisPremades;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const moduleAPI = (game.modules.get('alternate-classes-55e') as any).api;
      // Only use Martial Superiority for 1st and 2nd degree exploits
      if (moduleAPI.altMartialExploitsToDegrees[item.identifier] > 2)
        return false;
      const martialSuperiority = itemUtils.getItemByIdentifier(
        item.actor,
        'ac55eMartialSuperiority',
      ) as Item<'feat'> | undefined;
      if (!martialSuperiority) return false;
      if (!martialSuperiority.system?.uses?.value) return false;
      await genericUtils.update(martialSuperiority, {
        'system.uses.spent': martialSuperiority.system.uses.spent + 1,
      });
      return true;
    },

    spendAlternateMartialExploitUses: async function (uses, item) {
      const {
        utils: { genericUtils },
      } = chrisPremades;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const moduleAPI = (game.modules.get('alternate-classes-55e') as any).api;
      // Alternate Fighter Martial Superiority
      if (
        uses === 1 &&
        item?.system?.type?.subtype === 'martialExploit' &&
        (await moduleAPI._spendAltFighterMartialSuperiority(item))
      )
        return;
      const { martialExploits, savageExploits, deviousExploits } =
        moduleAPI.getAlternateMartialExploits(item.actor);
      if (deviousExploits) {
        const remainingUses =
          deviousExploits.system.uses.max - deviousExploits.system.uses.spent;
        await genericUtils.update(deviousExploits, {
          'system.uses.spent':
            deviousExploits.system.uses.spent + Math.min(uses, remainingUses),
        });
        uses -= Math.min(uses, remainingUses);
      }
      if (savageExploits && uses) {
        const remainingUses =
          savageExploits.system.uses.max - savageExploits.system.uses.spent;
        return await genericUtils.update(savageExploits, {
          'system.uses.spent':
            savageExploits.system.uses.spent + Math.min(uses, remainingUses),
        });
      }
      if (martialExploits && uses) {
        const remainingUses =
          martialExploits.system.uses.max - martialExploits.system.uses.spent;
        return await genericUtils.update(martialExploits, {
          'system.uses.spent':
            martialExploits.system.uses.spent + Math.min(uses, remainingUses),
        });
      }
      if (uses) {
        genericUtils.notify('Unknown class', 'error');
      }
    },

    getAlternateMartialExploitDie: function (item) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const moduleAPI = (game.modules.get('alternate-classes-55e') as any).api;
      const multiclassingLevel = moduleAPI.getAltMartialMCTotalLevel(
        item.actor,
      );
      const multiclassingDie =
        moduleAPI.getAltMartialExploitDieForMulticlassLevel(multiclassingLevel);
      let fighterDie =
        item.actor.system.scale?.['alternate-fighter']?.['exploit-die'];
      const masterAtArms =
        item.actor.classes['alternate-fighter']?.subclass?.identifier ===
        'master-at-arms';
      if (masterAtArms) {
        fighterDie =
          item.actor.system.scale?.['master-at-arms']?.['exploit-die'];
      }
      const barbarianDie =
        item.actor.system.scale?.['alternate-barbarian']?.['exploit-die'];
      const rogueDie =
        item.actor.system.scale?.['alternate-rogue']?.['exploit-die'];
      const maxSingleClassDie = [fighterDie, barbarianDie, rogueDie]
        .filter((maxDie) => maxDie)
        .sort((die1, die2) => die2.faces - die1.faces)[0];
      if (maxSingleClassDie?.faces < multiclassingDie.faces)
        return multiclassingDie;
      return maxSingleClassDie;
    },

    getAlternateMartialExploitDieWithActor: function (actor) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const moduleAPI = (game.modules.get('alternate-classes-55e') as any).api;
      const multiclassingLevel = moduleAPI.getAltMartialMCTotalLevel(actor);
      const multiclassingDie =
        moduleAPI.getAltMartialExploitDieForMulticlassLevel(multiclassingLevel);
      let fighterDie =
        actor.system.scale?.['alternate-fighter']?.['exploit-die'];
      const masterAtArms =
        actor.classes['alternate-fighter']?.subclass?.identifier ===
        'master-at-arms';
      if (masterAtArms) {
        fighterDie = actor.system.scale?.['master-at-arms']?.['exploit-die'];
      }
      const barbarianDie =
        actor.system.scale?.['alternate-barbarian']?.['exploit-die'];
      const rogueDie = actor.system.scale?.['alternate-rogue']?.['exploit-die'];
      const maxSingleClassDie = [fighterDie, barbarianDie, rogueDie]
        .filter((maxDie) => maxDie)
        .sort((die1, die2) => die2.faces - die1.faces)[0];
      if (maxSingleClassDie?.faces < multiclassingDie.faces)
        return multiclassingDie;
      return maxSingleClassDie;
    },
  };
  console.log('Alternate Classes 5e | Initialized API');
});

// Register CPR Macros
Hooks.on('ready', () => {
  const {
    utils: { macroUtils },
  } = chrisPremades;
  macroUtils.registerMacros(macros);
  console.log('Alternate Classes 5e | Registered CPR Macros');
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let socket: any;

export const getSocket = () => {
  if (!socket) throw new Error('[AC55e] Socket not registered yet');
  return socket;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
Hooks.once('socketlib.ready' as any, async () => {
  socket = await socketlib.registerModule('alternate-classes-55e');

  // Roll an item on whichever client this runs on
  socket.register(
    'rollItem',
    async (itemUuid: string, targetUuids: string[]) => {
      const item = (await fromUuid(itemUuid)) as Item<'weapon'> | null;
      if (!item?.actor) return;
      const targets = (
        await Promise.all(targetUuids.map((uuid) => fromUuid(uuid)))
      )
        .map((doc) => (doc as TokenDocument | null)?.object)
        .filter((t): t is Token => !!t);
      if (!targets.length) {
        console.warn('[AC55e] rollItem: no targets found on this client');
        return;
      }
      await chrisPremades.utils.workflowUtils.syntheticItemDataRoll(
        item,
        item.actor,
        targets,
      );
    },
  );
});
