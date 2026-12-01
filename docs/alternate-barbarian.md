# Barbarian Class Features Documentation

This document details the technical implementation, entry points, and constraints of the Barbarian class features in the Alternate Classes (5.5e) module.

## Lookup Table
| Feature / Subclass | File(s) or Path | Trigger / Hook | Key Effect & Constraints |
| :--- | :--- | :--- | :--- |
| Rage | `src/scripts/classes/alternate-barbarian/class-features/rage.ts` | `item` -> `rollFinished` | Scales duration at lvl 15. Priority: Alignment > Wild Sorcery > Elemental Chaos. |
| Rage Effect | `src/scripts/classes/alternate-barbarian/class-features/rageEffect.ts` | `midi`: `postAttackRoll`, `attackRollComplete`, `targetApplyDamage` (x2), `save`, `skill`, `check`; `combat`: `combatStart`, `turnEnd` | `turnEnd` removal suppressed by `ac55eFeralInstinct`. `Unstoppable` sets HP to 1. |
| Reckless Attack | `src/scripts/classes/alternate-barbarian/class-features/recklessAttack.ts` | `midi` -> `actor` -> `preAttackRollConfig` | 2-round duration. Advantage only for Strength attacks. |
| Feature Registry | `src/scripts/classes/alternate-barbarian/class-features/macros.ts` | N/A | Central registry for Barbarian class feature macros. |
| Path of Elemental Chaos | `src/scripts/classes/alternate-barbarian/subclasses/path-of-elemental-chaos/*` | `midi` -> `attackRollComplete` / `damageRollComplete` | Damage type via `heartOfChaos`. `Primeval Eruption` scales with level. |
| Path of Sorcery | `src/scripts/classes/alternate-barbarian/subclasses/path-of-sorcery/*` | `midi` -> `attackRollComplete` | `Unstable Sorcery` is probabilistic. `Wild Sorcery` takes priority over Elemental Chaos. |
| Path of the Ancestors | `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-ancestors/*` | `skill`/`check` / `sceneApplyDamage` | `Ancestral Knowledge` only for `int`/`wis`/`cha`. `Spectral Shield` requires Raging + 30ft. |
| Path of the Beast Heart | `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-beast-heart/*` | `midi` -> `attackRollComplete` | `Rhino` spirit requires character > target. |
| Path of the Berserker | `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-berserker/*` | `midi` -> `damageRollComplete` / `attackRollComplete` | `Frenzy` needs `ac55eRecklessAttack` active and own turn (unless `Unrivaled Fury`). |
| Path of the Champion | `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-champion/*` | `midi` -> `attackRollComplete` | `Invigorating Critical` (weapon only). `Mighty Blow` (Str-based only). |
| Path of the Brute | `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-brute/*` | `midi` -> `rollFinished` (creation) | Automatically replaces Unarmed Strike. |
| Path of the Lycan | `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-lycan/*` | `midi` -> `attackRollComplete` | `Bite` only heals on hit. `Infectious Fury` needs Raging + uses. |
| Path of the Zealot | `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-zealot/*` | `save` | `Unwavering Faith` only if save failed and uses remaining. |

## Class Features

### Rage
- **Path(s)**: `src/scripts/classes/alternate-barbarian/class-features/rage.ts`
- **Trigger / Hook**: `item` -> `pass: 'rollFinished'` (via `macros.ts`)
- **Behavior & Effect**: Checks `ac55eRageEffect`, scales duration (10m/1h at lvl 15), sets `ac55eSpectralWarriors` flag, determines damage type (Alignment > Wild Sorcery > Elemental Chaos), creates `ActiveEffect` (Str Save/Check, Damage bonus, DR, Concentration limit).
- **Constraints / Edge Cases**: Duration scales specifically at lvl 15. Damage type priority: Alignment > Wild Sorcery > Path of Elemental Chaos. Danger Sense prompt only if not raging.

### Rage Effect
- **Path(s)**: `src/scripts/classes/alternate-barbarian/class-features/rageEffect.ts`
- **Trigger / Hook**: `midi`: `actor` -> `postAttackRoll`, `attackRollComplete`, `targetApplyDamage` (x2), `save`, `skill`, `check`; `combat`: `combatStart`, `turnEnd`
- **Behavior & Effect**: Updates `lastRound`. `turnEnd` removal suppressed by `ac55eFeralInstinct`. `Unstoppable` flag on target sets HP to 1 and removes Rage. `UnstoppableSaveBonus` adds Con mod to Int, Wis, and Cha saves.
- **Constraints / Edge Cases**: `Unstoppable` sets HP to 1. `UnstoppableSaveBonus` only for Int, Wis, and Cha saves. `updateDamageType` requires `ac55eSpectralWarriors` and a space flag.

### Reckless Attack
- **Path(s)**: `src/scripts/classes/alternate-barbarian/class-features/recklessAttack.ts`
- **Trigger / Hook**: `midi` -> `actor` -> `pass: 'preAttackRollConfig'`
- **Behavior & Effect**: Prompts `ac55eRecklessAttack`, creates `ActiveEffect` with a 2-round duration. The effect grants advantage on Strength attacks via the `flags.automated-conditions-5e.attack.advantage` flag.
- **Constraints / Edge Cases**: Advantage is specifically granted for Strength attacks. Fixed 2-round duration.

## Feature Registry

- **File**: `src/scripts/classes/alternate-barbarian/class-features/macros.ts`

### Path of Elemental Chaos
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-elemental-chaos/*`
- **Behavior & Effect**: 
    - `controlledChaos`: Triggered on `midi` -> `actor` -> `attackRollComplete`. Determines damage type via `heartOfChaos`.
    - `elementalAffinity`: Handles effects for `elementAir`, `elementFire`, and `elementWater`.
    - `greaterWhirlwind`: Triggered on `midi` -> `actor` -> `attackRollComplete`. Calculates and applies damage.
    - `primevalEruption`: Triggered on `midi` -> `actor` -> `damageRollComplete`. Deals additional level-scaled damage.
- **Constraints / Edge Cases**: Damage type is dictated by `heartOfChaos`. `primevalEruption` damage scales with level.

### Path of Sorcery
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-sorcery/*`
- **Behavior & Effect**: 
    - `chaosIncarnate`: Triggered on `midi` -> `actor` -> `attackRollComplete`. Applies damage bonus.
    - `unstableSorcery`: Triggered on `midi` -> `actor` -> `attackRollComplete`. Chance for extra damage.
    - `wildSorcery`: Core feature affecting Rage damage type.
- **Constraints / Edge Cases**: `unstableSorcery` is probabilistic. `wildSorcery` takes priority over `Elemental Chaos`.

### Path of the Ancestors
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-ancestors/*`
- **Behavior & Effect**: 
    - `ancestralKnowledge`: Triggered on `skill` and `check`. Adds \"Exploit Die\" to `int`, `wis`, `cha`.
    - `spectralShield`: Triggered on `midi` -> `actor` -> `sceneApplyDamage`. Consumes reaction to reduce damage and trigger `vengefulAncestors`.
    - `spectralWarriors`: Provides `Ethereal Scourge` (advantage) and `Ethereal Scourge Resistance` (DR). Tracks space with a flag.
- **Constraints / Edge Cases**: `ancestralKnowledge` limited to specific types. `spectralShield` requires Raging + 30ft. `spectralWarriors` space management: warriors occupy a specific space and provide different effects depending on the current occupant.

### Path of the Beast Heart
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-beast-heart/*`
- **Behavior & Effect**: 
    - `Rhino` spirit: Triggered on `midi` -> `actor` -> `pass: 'attackRollComplete'`. Forces a save if the character is larger than the target and Raging.
- **Constraints / Edge Cases**: `Rhino` spirit requires the character to be larger than the target.

### Path of the Berserker
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-berserker/*`
- **Behavior & Effect**: 
    - `Frenzy`: Triggered on `midi` -> `actor` -> `pass: 'damageRollComplete'`. Adds damage based on the \"Exploit Die\" and consumes a \"use\" from the feat.
- **Constraints / Edge Cases**: `Frenzy` requires the `ac55eRecklessAttack` effect to be active and only applies if the user is on their own turn (unless `Unrivaled Fury` is active).

### Path of the Champion
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-champion/*`
- **Behavior & Effect**: 
    - `Invigorating Critical`: Triggered on `midi` -> `actor` -> `pass: 'attackRollComplete'`. If the attack is a critical hit, it heals the character.
    - `Mighty Blow`: Triggered on `midi` -> `actor` -> `pass: 'attackRollComplete'`. Allows the user to end their Rage to turn an attack into an automatic Critical Hit.
- **Constraints / Edge Cases**: `Invigorating Critical` only works on weapon attacks. `Mighty Blow` requires a Strength-based attack.

### Path of the Brute
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-brute/*`
- **Behavior & Effect**: 
    - `Unarmed and Dangerous`: Triggered on `midi` -> `item` -> `pass: 'rollFinished'` (on creation). Replaces standard \"Unarmed Strike\" with a \"Brute\" version that uses the \"Exploit Die\".
- **Constraints / Edge Cases**: `Unarmed and Dangerous` automatically creates the new item and removes the old one.

### Path of the Lycan
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-lycan/*`
- **Behavior & Effect**: 
    - `Bite`: Triggered on `midi` -> `item` -> `pass: 'attackRollComplete'`. Heals the character on a successful hit.
    - `Infectious Fury`: Triggered on `midi` -> `actor` -> `pass: 'attackRollComplete'`. Allows the user to force a target to attack others or take psychic damage.
    - `Tail`: Provides an AC bonus based on an \"Exploit Die\" roll.
- **Constraints / Edge Cases**: `Bite` only heals on hit. `Infectious Fury` requires the character to be Raging and have uses remaining.

### Path of the Zealot
- **Files**: `src/scripts/classes/alternate-barbarian/subclasses/path-of-the-zealot/*`
- **Behavior & Effect**: 
    - `Divine Alignment`: Determines the damage type of the Rage based on the chosen alignment (Evil -> Necrotic, Neutral -> Thunder, Good -> Radiant).
    - `Unwavering Faith`: Triggered on `save` rolls. Allows the user to add an \"Exploit Die\" to a save if they are Raging and the save is failed.
- **Constraints / Edge Cases**: `Unwavering Faith` only applies if the save is failed and the user has uses remaining.
