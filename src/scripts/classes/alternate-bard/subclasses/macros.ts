import CPRMacro from 'chris-premades/macro.js';
import blade from './blade/macros.js';
import conspirator from './conspirator/macros.js';
import fool from './fool/macros.js';
import loremaster from './loremaster/macros.js';
import mesmer from './mesmer/macros.js';
import skald from './skald/macros.js';

const macros: CPRMacro[] = [
  ...blade,
  ...conspirator,
  ...fool,
  ...loremaster,
  ...mesmer,
  ...skald,
];

export default macros;
