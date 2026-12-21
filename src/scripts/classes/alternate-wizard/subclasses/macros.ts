import CPRMacro from 'chris-premades/macro.js';
import abjurer from './abjurer/macros.js';
import conjurer from './conjurer/macros.js';
import enchanter from './enchanter/macros.js';

const macros: CPRMacro[] = [...abjurer, ...conjurer, ...enchanter];

export default macros;
