import CPRMacro from 'chris-premades/macro.js';
import arcanaDomain from './arcana-domain/macros.js';
import deathDomain from './death-domain/macros.js';

const macros: CPRMacro[] = [...arcanaDomain, ...deathDomain];

export default macros;
