import Activity from './Activity.js';
import { Advancement } from './Advancement.js';
import ItemUses from './ItemUses.js';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class SpellSystemData extends foundry.abstract.DataModel<any, any> {
  advancement: Advancement;
  activities?: Record<string, Activity>;
  uses?: ItemUses;
  actor?: Actor;
  description: {
    value: string;
    chat: string;
  };

  identifier: string;
  source: {
    revision: number;
    rules: string;
    [key: string]: unknown;
  };

  damage: {
    number: number | null;
    denomination: number | null;
    bonus: string;
    types: string[];
    custom: {
      enabled: boolean;
      formula?: string;
    };
    scaling: {
      number: number | null;
      mode?: string;
      formula?: string;
    };
  };

  sourceItem: string;

  crewed: boolean;
  enchant: Record<string, unknown>;
  prerequisites: {
    items: unknown[];
    repeatable: boolean;
    level: number | null;
  };

  properties: Set<string>;
  requirements: string;
  type: {
    value: string;
    subtype: string;
  };

  range: {
    labels: { range: 'Touch' | unknown };
    scalar: boolean;
    special: string;
    units: 'touch' | 'feet' | unknown;
    value: number | null;
  };

  duration: {
    concentration: boolean;
    scalar: boolean;
    special: string | undefined;
    units:
      | 'instantaneous'
      | 'special'
      | 'turn'
      | 'round'
      | 'minute'
      | 'hour'
      | 'day'
      | 'month'
      | 'year'
      | 'disp'
      | 'dstr'
      | 'perm';
    value: number;
  };

  level: number;

  advancementRootItem?: Item;

  [key: string]: unknown;
}

export default SpellSystemData;
