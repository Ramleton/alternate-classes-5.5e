import {
  MidiMacroEventDetails,
  MidiMacroFunction,
  MidiMacroFunctionArgs,
} from 'chris-premades/macro.js';
import {
  getSorceryPoints,
  isSorcererSpell,
  spendSorceryPoints,
} from '../../utils.js';

const UNLIMITED_METAMAGIC_LEVEL = 20;

type MetamagicMacroPass =
  | 'preItemRoll'
  | 'preambleComplete'
  | 'postAttackRoll'
  | 'attackRollComplete'
  | 'damageRollComplete'
  | 'applyDamage';

type MetamagicArgs = MidiMacroFunctionArgs & { feature: Item<'feat'> };

export type MetamagicPreCheck = (data: MetamagicArgs) => Promise<boolean>;

export type MetamagicHandler = (data: MetamagicArgs) => Promise<unknown>;

export interface MetamagicData {
  pass: MetamagicMacroPass;
  cprIdentifier: string;
  name?: string;
  exclusive: boolean;
  cost: number | ((data: MetamagicArgs) => number);
  preCheck: MetamagicPreCheck;
  handle: MetamagicHandler;
}

type MetamagicHandlerFactory = (args: {
  pass: MetamagicMacroPass;
  priority?: number;
}) => MidiMacroEventDetails;

interface Candidate {
  handler: MetamagicData;
  feature: Item<'feat'>;
  cost: number;
}

const metamagicHandlers: MetamagicData[] = [];

export const addMetamagicHandler = (handler: MetamagicData) => {
  metamagicHandlers.push(handler);
};

const labelFor = ({ name, cprIdentifier }: MetamagicData): string =>
  name ??
  cprIdentifier
    .replace(/^ac55e/, '')
    .replace(/([A-Z])/g, ' $1')
    .trim();

const promptMetamagicDialog = async (
  options: {
    label: string;
    value: string;
    cost: number;
    limited: boolean;
  }[],
  budget: number,
): Promise<string[]> => {
  const rows = options
    .map(
      ({ label, value, cost, limited }) => `
      <label style="display: flex; align-items: center; gap: 8px;">
        <input type="checkbox" name="mmFeature" value="${value}"
          data-cost="${cost}" ${limited ? 'data-limited' : ''} />
        <span>${label} (${cost} SP)</span>
      </label>`,
    )
    .join('');

  const result = await foundry.applications.api.DialogV2.wait({
    window: { title: 'Metamagic' },
    content: `
      <p>Sorcery Points: <strong class="mm-total">0</strong> / ${budget}</p>
      <div style="display: flex; flex-direction: column; gap: 6px; max-height: 240px; overflow-y: auto;">
        ${rows}
      </div>`,
    buttons: [
      {
        action: 'apply',
        label: 'Apply Selected',
        default: true,
        callback: (_event: Event, button: HTMLButtonElement) =>
          Array.from(
            button.form!.querySelectorAll<HTMLInputElement>(
              'input[name="mmFeature"]:checked',
            ),
            (box) => box.value,
          ),
      },
    ],
    render: (_event: Event, application: foundry.applications.api.DialogV2) => {
      const root = application.element;
      const boxes = [
        ...root.querySelectorAll<HTMLInputElement>('input[name="mmFeature"]'),
      ];
      const update = () => {
        const total = boxes
          .filter((box) => box.checked)
          .reduce((sum, box) => sum + Number(box.dataset.cost), 0);
        root.querySelector('.mm-total')!.textContent = String(total);
        root.querySelector<HTMLButtonElement>(
          '[data-action="apply"]',
        )!.disabled = total > budget;
      };
      boxes.forEach((box) =>
        box.addEventListener('change', () => {
          // Ticking one limited Metamagic unticks the other limited ones
          if (box.checked && 'limited' in box.dataset) {
            boxes
              .filter((other) => other !== box && 'limited' in other.dataset)
              .forEach((other) => (other.checked = false));
          }
          update();
        }),
      );
    },
    rejectClose: false,
  });

  return Array.isArray(result) ? (result as string[]) : [];
};

const handlerFactory: MetamagicHandlerFactory = ({ pass, priority = 0 }) => {
  const macro: MidiMacroFunction = async (data) => {
    const {
      utils: { genericUtils, itemUtils },
    } = chrisPremades;

    const feat = data.trigger.entity as Item<'feat'>;
    const actor = feat.actor;
    if (!actor || !isSorcererSpell(data.workflow.item)) return;

    // Level 20: no limit on Metamagics, and each costs 1 less
    const isMaxLevel =
      (actor.classes['alternate-sorcerer']?.system.levels ?? 0) >=
      UNLIMITED_METAMAGIC_LEVEL;

    data.workflow['alternate-classes-55e'] ??= {};
    const state = data.workflow['alternate-classes-55e'];

    const isLimited = (handler: MetamagicData) =>
      handler.exclusive && !isMaxLevel;
    const isAvailable = (handler: MetamagicData) =>
      !isLimited(handler) || !state.exclusiveMetamagicUsed;

    const usable: Candidate[] = [];
    for (const handler of metamagicHandlers) {
      if (handler.pass !== pass || !isAvailable(handler)) continue;
      try {
        const feature = itemUtils.getItemByIdentifier(
          actor,
          handler.cprIdentifier,
        ) as Item<'feat'> | undefined;
        const passed = feature
          ? await handler.preCheck({ ...data, feature })
          : false;
        console.log('[MM]', handler.cprIdentifier, {
          hasItem: !!feature,
          passed,
        });
        if (!feature || !passed) continue;
        const baseCost =
          typeof handler.cost === 'function'
            ? handler.cost({ ...data, feature })
            : handler.cost;
        const cost = isMaxLevel ? Math.max(0, baseCost - 1) : baseCost;
        usable.push({ handler, feature, cost });
      } catch (err) {
        console.error(`[MM] ${handler.cprIdentifier} check failed:`, err);
      }
    }

    // Points the spell itself still needs and hasn't paid yet
    const pendingSpellCost = 0;
    const budget = Math.max(0, getSorceryPoints(actor) - pendingSpellCost);
    // Free options stay available with no points left
    const affordable = usable.filter((c) => c.cost <= budget);
    if (!affordable.length) return;

    const selected = await promptMetamagicDialog(
      affordable.map(({ handler, cost }) => ({
        label: labelFor(handler),
        value: handler.cprIdentifier,
        cost,
        limited: isLimited(handler),
      })),
      budget,
    );

    let totalCost = 0;
    for (const { handler, feature, cost } of affordable) {
      if (!selected.includes(handler.cprIdentifier)) continue;
      if (!isAvailable(handler)) continue;
      try {
        const applied = await handler.handle({ ...data, feature });
        if (applied === false) continue;
        totalCost += cost;
        if (handler.exclusive) {
          state.exclusiveMetamagicUsed = true;
        }
      } catch (err) {
        console.error(
          `Alternate Classes 5.5e | Error executing Metamagic (${handler.cprIdentifier}):`,
          err,
        );
        genericUtils.notify(
          `Metamagic: Error executing ${labelFor(handler)}`,
          'error',
        );
      }
    }

    if (totalCost) await spendSorceryPoints(actor, totalCost);
  };

  return { pass, macro, priority };
};

export default handlerFactory;
