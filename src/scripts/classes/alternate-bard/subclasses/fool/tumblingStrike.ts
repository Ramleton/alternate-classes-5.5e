import { runActivity } from 'automation/utils.js';
import { isMeleeWeaponAttack } from 'automation/weaponUtils.js';
import CPRMacro from 'chris-premades/macro.js';
import { getBardicInspirationDie } from '../../class-features/utils.js';

const macro: CPRMacro = {
  identifier: 'ac55eTumblingStrike',
  name: 'Tumbling Strike',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      {
        pass: 'damageRollComplete',
        macro: async ({ trigger: { entity, token }, workflow }) => {
          const bard = workflow.actor as Actor5e;
          const {
            utils: {
              actorUtils,
              dialogUtils,
              effectUtils,
              genericUtils,
              socketUtils,
              workflowUtils,
            },
          } = chrisPremades;
          const feat = entity as Item<'feat'>;
          if (!feat.system.uses?.value) return;
          if (!isMeleeWeaponAttack({ feat, token, workflow })) return;
          if (!effectUtils.getEffectByIdentifier(bard, 'ac55eTumbling')) return;
          const userId = socketUtils.firstOwner(bard, true);
          let selection: string | boolean = await dialogUtils.confirm(
            'Tumbling Strike?',
            'Use Tumbling Strike?',
            userId,
          );
          if (!selection) return;
          const buttons: [string, string][] = [['Bonus Damage', 'damage']];
          const target = workflow.hitTargets.first() as Token;
          if (actorUtils.compareSize(bard, target, '>='))
            buttons.push(['Saving Throw', 'save']);
          if (buttons.length !== 1) {
            selection = await dialogUtils.buttonDialog(
              'Tumbling Strike',
              'Choose an option',
              buttons,
              { userId },
            );
            if (!selection) return;
          }
          if (selection === 'damage' || buttons.length === 1) {
            const die = getBardicInspirationDie(bard);
            if (!die) return;
            const formula = `1d${die.faces}`;
            await workflowUtils.bonusDamage(workflow, formula);
          } else {
            await runActivity(feat, 'save', [target]);
          }
          await genericUtils.update(feat, { 'system.uses.spent': 1 });
        },
        priority: 10,
      },
    ],
  },
};

export default macro;
