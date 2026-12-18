import CPRMacro from 'chris-premades/macro.js';
import abjurer from './abjurer/macros.js';
import conjurer from './conjurer/macros.js';

const macros: CPRMacro[] = [...abjurer, ...conjurer];

export default macros;
