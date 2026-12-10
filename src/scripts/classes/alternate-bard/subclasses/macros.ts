import CPRMacro from 'chris-premades/macro.js';
import fool from './fool/macros.js';
import loremaster from './loremaster/macros.js';
import skald from './skald/macros.js';

const macros: CPRMacro[] = [...fool, ...loremaster, ...skald];

export default macros;
