import CPRMacro from 'chris-premades/macro.js';
import arcanaDomain from './arcana-domain/macros.js';
import deathDomain from './death-domain/macros.js';
import lifeDomain from './life-domain/macros.js';
import lightDomain from './light-domain/macros.js';
import tempestDomain from './tempest-domain/macros.js';
import trickeryDomain from './trickery-domain/macros.js';
import warDomain from './war-domain/macros.js';

const macros: CPRMacro[] = [
  ...arcanaDomain,
  ...deathDomain,
  ...lifeDomain,
  ...lightDomain,
  ...tempestDomain,
  ...trickeryDomain,
  ...warDomain,
];

export default macros;
