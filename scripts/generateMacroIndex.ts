import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'fs';
import { basename, join, resolve } from 'path';
import { format, resolveConfig } from 'prettier';

// Directory & File Naming Constants
const MACROS_FILENAME = 'macros.ts';
const UTILS_FILENAME = 'utils.ts';
const UTILS_DIRNAME = 'utils';
const CLASS_FEATURES_DIR = 'class-features';
const ELDRITCH_INVOCATIONS_DIR = 'eldritch-invocations';
const METAMAGIC_DIR = 'metamagics';
const CHORDS_OF_POWER_DIR = 'chords-of-power';
const MYSTIC_TECHNIQUES_DIR = 'mystic-techniques';
const SUBCLASSES_DIR = 'subclasses';
const EXPLOIT_HANDLING_DIR = 'handling';
const FACTORY_DIR = 'factories';
const DEGREE_DIR_SUFFIX = '-degree';
const SPELL_LEVEL_SUFFIX = '-level';
const HANDLERS_FILENAME = 'handlers.ts';

const IGNORED_FILES = [UTILS_FILENAME, HANDLERS_FILENAME];

// Side-effect modules call one of these instead of exporting a macro
const HANDLER_REGISTRARS = ['addEldritchBlastHandler', 'addMetamagicHandler'];

const DEFAULT_EXPORT_PATTERN = /^export\s+default\b/m;

// Feature subdirectories directly beneath a class folder
const FEATURE_DIRS = [
  CLASS_FEATURES_DIR,
  MYSTIC_TECHNIQUES_DIR,
  ELDRITCH_INVOCATIONS_DIR,
  METAMAGIC_DIR,
  CHORDS_OF_POWER_DIR,
];

function toCamelCase(fileName: string): string {
  return fileName.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function isDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Generates a local macros.ts file for a directory containing raw macro files.
 */
function generateMacrosIndex(
  folderPath: string,
  indexFileName = MACROS_FILENAME,
  contextName = '',
): string[] {
  const allFiles = readdirSync(folderPath)
    .filter((f) => {
      if (!f.endsWith('.ts') || f === indexFileName) return false;

      const lowerFileName = f.toLowerCase();
      if (IGNORED_FILES.includes(lowerFileName)) return false;

      return true;
    })
    .sort();

  const macroFiles: string[] = [];
  const handlerFiles: string[] = [];

  // Categorize files into standard CPRMacros vs Side-Effect Handlers
  for (const file of allFiles) {
    const filePath = join(folderPath, file);
    const content = readFileSync(filePath, 'utf-8');

    if (DEFAULT_EXPORT_PATTERN.test(content)) {
      // A default import also runs any handler registration in the file
      macroFiles.push(file);
    } else if (
      HANDLER_REGISTRARS.some((name) => content.includes(`${name}(`))
    ) {
      handlerFiles.push(file);
    } else {
      console.warn(
        `   !! Skipped ${filePath}: no default export or handler registration`,
      );
    }
  }

  if (macroFiles.length === 0 && handlerFiles.length === 0) return [];

  const names = macroFiles.map((f) => toCamelCase(basename(f, '.ts')));

  // Direct side-effect imports for handler files
  const handlerImports = handlerFiles
    .map((f) => `import './${basename(f, '.ts')}.js';`)
    .join('\n');

  // Standard imports for regular CPRMacros
  const macroImports = macroFiles
    .map((f, i) => `import ${names[i]} from './${basename(f, '.ts')}.js';`)
    .join('\n');

  const handlerSection = handlerImports ? `${handlerImports}\n` : '';

  const content = `import CPRMacro from 'chris-premades/macro.js';
${handlerSection}${macroImports}

const macros: CPRMacro[] = [${names.join(', ')}];

export default macros;
`;

  writeFileSync(join(folderPath, indexFileName), content);

  if (contextName) {
    console.log(
      `   -> Processed raw macros for ${contextName} (${macroFiles.length} macros, ${handlerFiles.length} handlers found)`,
    );
  }

  return names;
}

/**
 * Deeply formats all created index files using your local Prettier settings.
 */
async function formatGeneratedFiles(filesToFormat: string[]): Promise<void> {
  if (filesToFormat.length === 0) return;
  const prettierConfig = await resolveConfig(filesToFormat[0]);

  for (const filePath of filesToFormat) {
    try {
      const content = readFileSync(filePath, 'utf-8');
      const formatted = await format(content, {
        parser: 'typescript',
        ...prettierConfig,
      });
      writeFileSync(filePath, formatted);
    } catch (error) {
      console.error(`Error formatting ${filePath}: ${error}`);
    }
  }
}

/**
 * Helper to process a flat subfolder of macros within a class directory (e.g. class-features, mystic-techniques).
 */
function processMacrosDirectory(
  parentPath: string,
  dirName: string,
  className: string,
  classImports: string[],
  classSpreads: string[],
  filesToFormat: string[],
): void {
  const dirFullPath = join(parentPath, dirName);
  if (!isDirectory(dirFullPath)) return;

  const macros = generateMacrosIndex(
    dirFullPath,
    MACROS_FILENAME,
    `${className} ${dirName}`,
  );

  const indexFilePath = join(dirFullPath, MACROS_FILENAME);
  if (macros.length > 0 || existsSync(indexFilePath)) {
    filesToFormat.push(indexFilePath);
    const importName = toCamelCase(dirName);
    classImports.push(`import ${importName} from './${dirName}/macros.js';`);
    classSpreads.push(`...${importName}`);
  }
}

/**
 * Processes class-related directories (features, subclasses) and compiles classes/macros.ts
 */
function processClassesFolder(
  classesPath: string,
  classesIndexFile: string,
  filesToFormat: string[],
): string[] {
  const registeredClasses: string[] = [];
  if (!isDirectory(classesPath)) return registeredClasses;

  const classDirs = readdirSync(classesPath).filter(
    (f) =>
      f !== MACROS_FILENAME &&
      f !== 'utils' &&
      isDirectory(join(classesPath, f)),
  );

  for (const classDir of classDirs) {
    const className = classDir;
    console.log(`\nGenerating macros.ts for ${className}...`);

    const classFullPath = join(classesPath, classDir);
    const subclassPath = join(classFullPath, SUBCLASSES_DIR);

    const classImports: string[] = [];
    const classSpreads: string[] = [];

    const baseMacros = generateMacrosIndex(classFullPath, MACROS_FILENAME);
    if (baseMacros.length > 0) {
      filesToFormat.push(join(classFullPath, MACROS_FILENAME));
    }

    // Process single-level feature directories
    for (const featureDir of FEATURE_DIRS) {
      processMacrosDirectory(
        classFullPath,
        featureDir,
        className,
        classImports,
        classSpreads,
        filesToFormat,
      );
    }

    // Process nested subclass directories
    if (isDirectory(subclassPath)) {
      const subdirs = readdirSync(subclassPath).filter(
        (f) =>
          f !== UTILS_DIRNAME &&
          f !== FACTORY_DIR &&
          isDirectory(join(subclassPath, f)),
      );
      const activeSubclasses: string[] = [];

      for (const subdir of subdirs) {
        const path = join(subclassPath, subdir);
        const subMacros = generateMacrosIndex(
          path,
          MACROS_FILENAME,
          `${className} subclass: ${subdir}`,
        );

        const subIndexFile = join(path, MACROS_FILENAME);
        // Include subclass if it generated macros OR created an index file for handlers
        if (subMacros.length > 0 || existsSync(subIndexFile)) {
          activeSubclasses.push(subdir);
          filesToFormat.push(subIndexFile);
        }
      }

      if (activeSubclasses.length > 0) {
        const subIndexFile = join(subclassPath, MACROS_FILENAME);
        filesToFormat.push(subIndexFile);

        const imports = activeSubclasses
          .map(
            (name) => `import ${toCamelCase(name)} from './${name}/macros.js';`,
          )
          .join('\n');

        const content = `import CPRMacro from 'chris-premades/macro.js';
${imports}

const macros: CPRMacro[] = [${activeSubclasses.map((n) => `...${toCamelCase(n)}`).join(', ')}];

export default macros;
`;
        writeFileSync(subIndexFile, content);

        classImports.push(
          `import subclasses from './${SUBCLASSES_DIR}/macros.js';`,
        );
        classSpreads.push('...subclasses');
      }
    }

    const classIndexFile = join(classFullPath, 'macros.ts');
    filesToFormat.push(classIndexFile);

    const classContent = `import CPRMacro from 'chris-premades/macro.js';
${classImports.join('\n')}

const macros: CPRMacro[] = [
  ${classSpreads.join(',\n  ')}
];

export default macros;
`;
    writeFileSync(classIndexFile, classContent);
    registeredClasses.push(classDir);

    console.log(`Generated macros.ts for ${className}.`);
  }

  const classesImports = registeredClasses
    .map((c) => `import ${toCamelCase(c)} from './${c}/macros.js';`)
    .join('\n');
  const classesSpreads = registeredClasses
    .map((c) => `...${toCamelCase(c)}`)
    .join(',\n  ');

  const classesContent = `import CPRMacro from 'chris-premades/macro.js';
${classesImports}

const macros: CPRMacro[] = [
  ${classesSpreads}
];

export default macros;
`;
  writeFileSync(classesIndexFile, classesContent);

  return registeredClasses;
}

/**
 * Processes degree exploits and handling subdirectories and compiles exploits/macros.ts
 */
function processExploitsFolder(
  exploitsPath: string,
  exploitsIndexFile: string,
): string[] {
  const registeredDegrees: string[] = [];
  const registeredExploitHandlers: string[] = [];

  if (!isDirectory(exploitsPath)) return registeredDegrees;

  console.log(`\nGenerating macros.ts for exploits...`);

  const degreeDirs = readdirSync(exploitsPath).filter(
    (f) =>
      f !== MACROS_FILENAME &&
      f !== UTILS_DIRNAME &&
      isDirectory(join(exploitsPath, f)) &&
      f.endsWith(DEGREE_DIR_SUFFIX),
  );

  for (const degreeDir of degreeDirs) {
    const degreeFullPath = join(exploitsPath, degreeDir);
    const degreeMacros = generateMacrosIndex(
      degreeFullPath,
      MACROS_FILENAME,
      `exploits/${degreeDir}`,
    );

    if (
      degreeMacros.length > 0 ||
      readdirSync(degreeFullPath).includes(MACROS_FILENAME)
    ) {
      registeredDegrees.push(degreeDir);
    }
  }

  const handlingMacros = generateMacrosIndex(
    join(exploitsPath, EXPLOIT_HANDLING_DIR),
    MACROS_FILENAME,
    `exploits/${EXPLOIT_HANDLING_DIR}`,
  );

  if (
    handlingMacros.length > 0 ||
    readdirSync(join(exploitsPath, EXPLOIT_HANDLING_DIR)).includes(
      MACROS_FILENAME,
    )
  ) {
    registeredExploitHandlers.push(EXPLOIT_HANDLING_DIR);
  }

  if (registeredDegrees.length > 0) {
    const exploitsImports = registeredDegrees
      .map((d) => `import degree${toCamelCase(d)} from './${d}/macros.js';`)
      .join('\n');
    const exploitHandlerImports = registeredExploitHandlers
      .map(
        (d) =>
          `import ${toCamelCase(d)} from './${EXPLOIT_HANDLING_DIR}/macros.js';`,
      )
      .join('\n');
    const exploitsSpreads = registeredDegrees
      .map((d) => `...degree${toCamelCase(d)}`)
      .join(',\n  ');
    const exploitHandlersSpreads = registeredExploitHandlers
      .map((d) => `...${toCamelCase(d)}`)
      .join(',\n  ');

    const exploitsContent = `import CPRMacro from 'chris-premades/macro.js';
${exploitsImports}
${exploitHandlerImports}

const macros: CPRMacro[] = [
  ${exploitsSpreads},
  ${exploitHandlersSpreads}
];

export default macros;
`;
    writeFileSync(exploitsIndexFile, exploitsContent);
    console.log(`Generated macros.ts for exploits.`);
  } else {
    writeFileSync(exploitsIndexFile, `export default [];\n`);
  }

  return registeredDegrees;
}

function processSpellsFolder(
  spellsPath: string,
  spellsIndexFile: string,
): string[] {
  const registeredSpells: string[] = [];
  if (!isDirectory(spellsPath)) return registeredSpells;

  const spellLevelDirs = readdirSync(spellsPath).filter(
    (f) =>
      f !== MACROS_FILENAME &&
      f !== UTILS_DIRNAME &&
      isDirectory(join(spellsPath, f)) &&
      f.endsWith(SPELL_LEVEL_SUFFIX),
  );

  for (const spellDir of spellLevelDirs) {
    const spellFullPath = join(spellsPath, spellDir);
    const spellMacros = generateMacrosIndex(
      spellFullPath,
      MACROS_FILENAME,
      `spells/${spellDir}`,
    );

    if (
      spellMacros.length > 0 ||
      readdirSync(spellFullPath).includes(MACROS_FILENAME)
    ) {
      registeredSpells.push(spellDir);
    }
  }

  if (registeredSpells.length > 0) {
    const spellsImport = registeredSpells
      .map((d) => `import ${toCamelCase(d)} from './${d}/macros.js';`)
      .join('\n');
    const spellsSpreads = registeredSpells
      .map((d) => `...${toCamelCase(d)}`)
      .join(',\n  ');

    const spellsContent = `import CPRMacro from 'chris-premades/macro.js';
${spellsImport}

const macros: CPRMacro[] = [
  ${spellsSpreads},
];

export default macros;
`;
    writeFileSync(spellsIndexFile, spellsContent);
    console.log(`Generated macros.ts for spells.`);
  } else {
    writeFileSync(spellsIndexFile, `export default [];\n`);
  }

  return registeredSpells;
}

/**
 * Compiles the root entrypoint macro file src/scripts/macros.ts
 */
function generateRootIndex(
  rootIndexFile: string,
  hasClasses: boolean,
  hasExploits: boolean,
  hasSpells: boolean,
): void {
  const rootImports: string[] = [];
  const rootSpreads: string[] = [];

  if (hasClasses) {
    rootImports.push(`import classes from './classes/macros.js';`);
    rootSpreads.push('...classes');
  }
  if (hasExploits) {
    rootImports.push(`import exploits from './exploits/macros.js';`);
    rootSpreads.push('...exploits');
  }

  if (hasSpells) {
    rootImports.push(`import spells from './spells/macros.js';`);
    rootSpreads.push('...spells');
  }

  const rootContent = `import CPRMacro from 'chris-premades/macro.js';
${rootImports.join('\n')}

const macros: CPRMacro[] = [
  ${rootSpreads.join(',\n  ')}
];

export default macros;
`;
  writeFileSync(rootIndexFile, rootContent);
  console.log(
    `\nSuccessfully compiled all class layouts, spells, and degree exploit structural branches!`,
  );
}

/**
 * Top-down orchestrator script mapping classes and exploits safely
 */
async function buildFromRoot(): Promise<void> {
  const scriptsRoot = resolve('./src/scripts');
  const classesPath = join(scriptsRoot, 'classes');
  const exploitsPath = join(scriptsRoot, 'exploits');
  const spellsPath = join(scriptsRoot, 'spells');

  const classesIndexFile = join(classesPath, MACROS_FILENAME);
  const exploitsIndexFile = join(exploitsPath, MACROS_FILENAME);
  const spellsIndexFile = join(spellsPath, MACROS_FILENAME);
  const rootIndexFile = join(scriptsRoot, MACROS_FILENAME);

  const filesToFormat = [
    rootIndexFile,
    classesIndexFile,
    exploitsIndexFile,
    spellsIndexFile,
  ];

  const registeredClasses = processClassesFolder(
    classesPath,
    classesIndexFile,
    filesToFormat,
  );
  const registeredDegrees = processExploitsFolder(
    exploitsPath,
    exploitsIndexFile,
  );
  const registeredSpells = processSpellsFolder(spellsPath, spellsIndexFile);

  generateRootIndex(
    rootIndexFile,
    registeredClasses.length > 0,
    registeredDegrees.length > 0,
    registeredSpells.length > 0,
  );

  await formatGeneratedFiles(filesToFormat);
}

buildFromRoot();
