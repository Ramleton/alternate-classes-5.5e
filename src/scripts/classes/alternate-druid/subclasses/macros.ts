import CPRMacro from 'chris-premades/macro.js';
import circleOfDecay from './circle-of-decay/macros.js';
import circleOfTheLand from './circle-of-the-land/macros.js';

const macros: CPRMacro[] = [...circleOfDecay, ...circleOfTheLand];

export default macros;
