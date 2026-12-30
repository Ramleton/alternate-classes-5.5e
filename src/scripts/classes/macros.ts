import CPRMacro from 'chris-premades/macro.js';
import alternateBarbarian from './alternate-barbarian/macros.js';
import alternateBard from './alternate-bard/macros.js';
import alternateCleric from './alternate-cleric/macros.js';
import alternateDruid from './alternate-druid/macros.js';
import alternateFighter from './alternate-fighter/macros.js';
import alternateMonk from './alternate-monk/macros.js';
import alternatePaladin from './alternate-paladin/macros.js';
import alternateRanger from './alternate-ranger/macros.js';
import alternateRogue from './alternate-rogue/macros.js';
import alternateSorcerer from './alternate-sorcerer/macros.js';
import alternateWarlock from './alternate-warlock/macros.js';
import alternateWizard from './alternate-wizard/macros.js';

const macros: CPRMacro[] = [
  ...alternateBarbarian,
  ...alternateBard,
  ...alternateCleric,
  ...alternateDruid,
  ...alternateFighter,
  ...alternateMonk,
  ...alternatePaladin,
  ...alternateRanger,
  ...alternateRogue,
  ...alternateSorcerer,
  ...alternateWarlock,
  ...alternateWizard,
];

export default macros;
