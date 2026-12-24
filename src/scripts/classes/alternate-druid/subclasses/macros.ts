import CPRMacro from 'chris-premades/macro.js';
import circleOfDecay from './circle-of-decay/macros.js';
import circleOfTheLand from './circle-of-the-land/macros.js';
import circleOfTheTides from './circle-of-the-tides/macros.js';

const macros: CPRMacro[] = [
  ...circleOfDecay,
  ...circleOfTheLand,
  ...circleOfTheTides,
];

export default macros;
