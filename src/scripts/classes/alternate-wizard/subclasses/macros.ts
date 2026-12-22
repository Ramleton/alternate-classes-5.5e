import CPRMacro from 'chris-premades/macro.js';
import abjurer from './abjurer/macros.js';
import bladesinger from './bladesinger/macros.js';
import conjurer from './conjurer/macros.js';
import enchanter from './enchanter/macros.js';
import evoker from './evoker/macros.js';
import illusionist from './illusionist/macros.js';

const macros: CPRMacro[] = [
  ...abjurer,
  ...bladesinger,
  ...conjurer,
  ...enchanter,
  ...evoker,
  ...illusionist,
];

export default macros;
