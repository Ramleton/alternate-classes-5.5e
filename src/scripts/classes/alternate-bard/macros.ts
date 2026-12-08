import CPRMacro from 'chris-premades/macro.js';
import classFeatures from './class-features/macros.js';
import chordsOfPower from './chords-of-power/macros.js';

const macros: CPRMacro[] = [...classFeatures, ...chordsOfPower];

export default macros;
