import CPRMacro from 'chris-premades/macro.js';
import classes from './classes/macros.js';
import exploits from './exploits/macros.js';
import spells from './spells/macros.js';

const macros: CPRMacro[] = [...classes, ...exploits, ...spells];

export default macros;
