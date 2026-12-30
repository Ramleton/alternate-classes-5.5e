import CPRMacro from 'chris-premades/macro.js';
import handlerFactory from './handling/metamagicHandler.js';

const macro: CPRMacro = {
  identifier: 'ac55eMetamagic',
  name: 'Metamagic',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    actor: [
      handlerFactory({ pass: 'preItemRoll', priority: 10 }),
      handlerFactory({ pass: 'preambleComplete', priority: 10 }),
      handlerFactory({ pass: 'postAttackRoll', priority: 10 }),
      handlerFactory({ pass: 'attackRollComplete', priority: 10 }),
      handlerFactory({ pass: 'damageRollComplete', priority: 10 }),
      handlerFactory({ pass: 'applyDamage', priority: 10 }),
    ],
  },
};

export default macro;
