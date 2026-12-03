import {
  ALTERNATE_MARTIAL_EXPLOIT_TIERS,
  ALTERNATE_MARTIAL_MULTICLASSING_RECORD,
} from 'exploits/config/exploitConfig.js';
import {
  calcAlternateMartialMulticlassLevel,
  getAlternateMartialExploitDice,
  getAlternateMartialExploitDie,
  getExploitDegree,
  isAlternateMartialExploit,
} from 'exploits/utils.js';
import { getExploitSaveDC } from 'exploits/utils/exploitUtils.js';

interface ExploitTabAlternateMartialClass {
  id: string;
  uuid: string;
  subclassUuid?: string;
  name: string;
  img: string;
  level: number;
  saveDC: string;
  hasSubclass: boolean;
  subclassName?: string;
  subclassImg?: string;
}

const MODULE_ID = 'alternate-classes-55e';

async function toggleExploitPip(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  this: any,
  _event: Event,
  target: HTMLElement,
) {
  const actor = this.actor as Actor5e;
  if (!actor?.isOwner) return;
  const index = Number(target.dataset.index);
  const max = getAlternateMartialExploitDice(actor);
  const spent = actor.flags[MODULE_ID]?.exploitData?.spent ?? 0;
  const available = max - spent;
  // Filled pip: spend it and everything right of it. Spent pip: restore through it.
  const newAvailable = index < available ? index : index + 1;
  const {
    utils: { genericUtils },
  } = chrisPremades;
  await genericUtils.setFlag(
    actor,
    MODULE_ID,
    'exploitData.spent',
    max - newAvailable,
  );
}

Hooks.once('init', () => {
  const SheetClass = dnd5e.applications.actor.CharacterActorSheet;

  SheetClass.TABS.push({
    tab: 'exploits',
    label: 'Exploits',
    icon: 'fas fa-sword',
  });

  SheetClass.PARTS.exploits = {
    container: { classes: ['tab-body'], id: 'tabs' },
    template: 'modules/alternate-classes-55e/assets/templates/exploitsTab.hbs',
    templates: ['systems/dnd5e/templates/inventory/inventory.hbs'],
    scrollable: [''],
  };

  SheetClass.DEFAULT_OPTIONS.actions ??= {};
  SheetClass.DEFAULT_OPTIONS.actions.toggleExploitPip = toggleExploitPip;

  console.log(
    '[Alternate Classes 5.5e]: Added Alternate Martial Exploits Tab to Character Sheets',
  );
});

// Helper function (e.g., in a utils file or within this file)
const processAlternateMartialClass = (
  actor: Actor5e,
  altClassKey: string,
): ExploitTabAlternateMartialClass | null => {
  const classItem: Actor5e['classes'][string] = actor.classes[altClassKey];
  if (!(altClassKey in ALTERNATE_MARTIAL_MULTICLASSING_RECORD)) return null;

  const classConfig = ALTERNATE_MARTIAL_MULTICLASSING_RECORD[altClassKey];
  let subclassUuid: string | undefined;
  let subclassName: string | undefined;
  let subclassImg: string | undefined;
  let hasSubclass = false;
  let effectiveAltClassId = altClassKey;

  if (typeof classConfig !== 'number') {
    const altSubclass = (
      classItem as {
        subclass?: {
          identifier: string;
          uuid: string;
          name: string;
          img: string;
        };
      }
    ).subclass;
    const altSubclassIdentifier = altSubclass?.identifier;

    if (altSubclassIdentifier && altSubclassIdentifier in classConfig) {
      effectiveAltClassId = altSubclassIdentifier;
      subclassUuid = altSubclass.uuid;
      subclassName = altSubclass.name;
      subclassImg = altSubclass.img;
      hasSubclass = true;
    } else {
      return null;
    }
  }

  const saveDC = getExploitSaveDC(actor, effectiveAltClassId);
  return {
    id: altClassKey,
    uuid: classItem.uuid!,
    name: hasSubclass ? `${classItem.name} (${subclassName})` : classItem.name,
    img: classItem.img!,
    level: classItem.system.levels,
    saveDC: saveDC ? saveDC + '' : '-',
    hasSubclass,
    subclassUuid,
    subclassName,
    subclassImg,
  };
};

type OrderedNumber = `${number}${'th' | 'st' | 'nd' | 'rd'}`;

const numberToOrdering = (num: number): OrderedNumber => {
  const strNum = num.toString();
  if (strNum.endsWith('1')) {
    if (strNum.endsWith('11')) return `${num}th`;
    return `${num}st`;
  }
  if (num.toString().endsWith('2')) {
    if (strNum.endsWith('12')) return `${num}th`;
    return `${num}nd`;
  }
  if (num.toString().endsWith('3')) {
    if (strNum.endsWith('13')) return `${num}th`;
    return `${num}rd`;
  }
  return `${num}th`;
};

// ? Hooks.on requires Foundry types for hooks, dnd5e hooks are not included
// eslint-disable-next-line @typescript-eslint/no-explicit-any
Hooks.on('dnd5e.prepareSheetContext' as any, (sheet, partId, context) => {
  if (partId !== 'exploits') return;
  if (sheet.actor.type !== 'character') return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Inventory = customElements.get(sheet.options.elements.inventory) as any;
  if (!Inventory) return;

  // FIX: Safely retrieve the actor's items directly from the actor document
  const actorItems = sheet.actor.items ?? [];

  const exploitItems = actorItems.filter((i) =>
    isAlternateMartialExploit(i),
  ) as Item<'feat'>[];

  const columns = Inventory.mapColumns([
    { id: 'uses', order: 200 },
    'recovery',
    'controls',
  ]);

  const sections: {
    columns: unknown[];
    id: string;
    label: string;
    items: unknown[];
  }[] = [];

  for (let degree = 1; degree <= 5; degree++) {
    const degreeExploits = exploitItems.filter(
      (i) => getExploitDegree(i) === degree,
    );

    // Only create a section if there are items for this degree
    if (degreeExploits.length > 0) {
      sections.push({
        columns,
        id: `degree-${degree}`,
        label: `Degree ${degree}`,
        items: degreeExploits,
      });
    }
  }

  const preparedSections =
    sections.length > 0 ? Inventory.prepareSections(sections) : [];

  context.sections = preparedSections;

  context.listControls = {
    label: 'Search Exploits',
    list: 'exploits',
    filters: [],
    sorting: [
      {
        key: 'a',
        label: 'SIDEBAR.SortModeAlpha',
        dataset: {
          icon: 'fa-solid fa-arrow-down-a-z',
        },
      },
    ],
    grouping: [],
  };
  context.label = 'Exploits';

  const exploitData = sheet.actor.flags['alternate-classes-55e']?.exploitData;
  const maxDice = getAlternateMartialExploitDice(sheet.actor);

  const available = Math.max(0, maxDice - (exploitData?.spent ?? 0));

  context.exploitDice = {
    value: available,
    max: maxDice,
    die: getAlternateMartialExploitDie(sheet.actor),
    canEdit: sheet.actor.isOwner,
    pips: Array.from({ length: maxDice }, (_, index) => ({
      index,
      available: index < available,
      label:
        index < available
          ? `${numberToOrdering(index + 1)} Exploit Die`
          : 'Expended Exploit Die',
    })),
  };

  context.exploitCount = exploitItems.length;

  const activeClasses: ExploitTabAlternateMartialClass[] = Object.keys(
    sheet.actor.classes,
  ).reduce((acc: ExploitTabAlternateMartialClass[], altClassKey) => {
    const processedClass = processAlternateMartialClass(
      sheet.actor,
      altClassKey,
    );
    if (processedClass) acc.push(processedClass);
    return acc;
  }, []);

  context.activeClasses = activeClasses;
  context.multiclassLevel = calcAlternateMartialMulticlassLevel(sheet.actor);
  context.multiclassTable = ALTERNATE_MARTIAL_EXPLOIT_TIERS.map((tier) => ({
    level: `${numberToOrdering(tier.minLevel)} - ${numberToOrdering(tier.maxLevel)}`,
    count: tier.count,
    die: tier.die,
  }));
});
