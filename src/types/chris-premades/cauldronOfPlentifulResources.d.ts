import { DialogApp } from './applications.js';
import Summons from './summons.js';
import Teleport from './teleport.js';
import Utils from './utils.js';

export default interface CauldronOfPlentifulResources {
  Summons: typeof Summons;
  Teleport: typeof Teleport;
  DialogApp: typeof DialogApp;
  utils: Utils;
}
