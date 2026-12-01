# Alternate Fighter Subclasses Documentation

This document provides a technical overview of the implementation for all Fighter subclasses and features in the Alternate Classes 5.5e module.

## Lookup Table

| Feature / Subclass | File(s) or Path                                                                                                                                      | Trigger / Hook                                                    | Key Effect & Constraints                                                                                                                                                                                    |
| :----------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Eye for Talent     | `src/scripts/classes/alternate-fighter/class-features/eyeForTalent.ts`                                                                               | `item` -> `rollFinished` (Use), `midi` -> `attackRollComplete`    | Grants info on target (AC, Abilities, Senses, Traits). `attackRollComplete` triggers a search check.                                                                                                        |
| Champion           | `src/scripts/classes/alternate-fighter/subclasses/champion/devastatingCritical.ts`                                                                   | `midi.actor.damageRollComplete`                                   | Level 15+ requirement. If a hit is a critical, rolls damage with `maximize: true`.                                                                                                                          |
| Knight-errant      | `src/scripts/classes/alternate-fighter/subclasses/knight-errant/chivalricMark.ts`, `nobleGuardian.ts`                                                | `midi.actor.attackRollComplete`, `sceneApplyDamage`, `movedScene` | `Chivalric Mark` creates a 2-turn effect giving disadvantage to attackers. `Noble Guardian` provides AC bonus or resistance using an exploit die.                                                           |
| Marksman           | `src/scripts/classes/alternate-fighter/subclasses/marksman/eliteReflexes.ts`, `tacticalReposition.ts`                                                | `save`/`skill` bonus, `midi.actor.rollFinished`                   | `Elite Reflexes` adds a bonus to Dex saves/skills. `Tactical Reposition` performs a synthetic activity roll for repositioning.                                                                              |
| Master-at-arms     | `src/scripts/classes/alternate-fighter/subclasses/master-at-arms/combatTheorist.ts`, `masterfulFocus.ts`                                             | `skill` bonus, `midi.actor.rollFinished`                          | `Combat Theorist` grants a bonus to Intelligence (History) checks. `Masterful Focus` performs synthetic activity on specific items.                                                                         |
| Ronin              | `src/scripts/classes/alternate-fighter/subclasses/ronin/lordlyBearing.ts`                                                                            | `skill` bonus                                                     | Grants bonuses to History, Insight, Performance, and Persuasion skills when "Exiled Courtier" items are equipped.                                                                                           |
| Runecarver         | `src/scripts/classes/alternate-fighter/subclasses/runecarver/elderInsight.ts`, `endRunicMight.ts`, `runeCarving.ts`, `runicMight.ts`, `runicWard.ts` | Various (Midi, Rest)                                              | `Elder Insight` and `Rune Carving` manage invocations. `Runic Might` manages size increase, strength bonuses, and damage bonuses. `Runic Ward` handles reaction-based AC protection and rune invocation.    |
| Shadowdancer       | `src/scripts/classes/alternate-fighter/subclasses/shadowdancer/conjureShade.ts`, `conjureShadeActive.ts`                                             | `midi.actor.conjure`, `sceneApplyDamage`, `turnEnd`               | Manages summoning of "Shadowdancer Shade" tokens. Handles teleportation, attacks, dismissal, and "Dark Sacrifice" (sacrificing a shade to reduce damage).                                                   |
| Sylvan Archer      | `src/scripts/classes/alternate-fighter/subclasses/sylvan-archer/enchantedShotPrompt.ts`, `enchantedShotReset.ts`, `enchantedShotSave.ts`             | `midi.actor.attackRollComplete`                                   | Handles "Enchanted Shots" (Banishing, Beguiling, Bursting, Enfeebling, Grasping, Piercing, Umbral, Severing, Technical, Transposing). Includes "Legendary Sylvan Archer" for multiple-target saving throws. |

## Class Features

### Eye for Talent

- **Files**: `src/scripts/classes/alternate-fighter/class-features/eyeForTalent.ts`
- **Trigger / Hook**: `midi` -> `actor` -> `pass: 'attackRollComplete'`, `item` -> `pass: 'rollFinished'`
- **Behavior & Effect**:
  - `apply`: Creates an "Eye for Talent: Bonus" effect on the target.
  - `during`: Performs a synthetic "search" activity. If successful, prompts the player to choose an option (AC, Highest Ability, Lowest Ability, Special Senses, or Resistances/Immunities/Vulnerabilities).
  - **Chat Output**: Displays the chosen information in the chat for the GM.
- **Constraints / Edge Cases**:
  - `apply` only triggers if there are hit targets.
  - `during` check DC is `8 + enemyLevel`.
  - If the search fails, "Eye for Talent: Fail" is applied to the target.
  - `duration` for the bonus effect is 60 seconds.

## Subclass Technical Breakdowns

### Champion

- **Files**: `src/scripts/classes/alternate-fighter/subclasses/champion/devastatingCritical.ts`
- **Behavior & Effect**:
  - `devastatingCritical`: Triggered on `midi` -> `actor` -> `pass: 'damageRollComplete'`. If the hit is a critical, it rolls damage with `maximize: true`.
- **Constraints / Edge Cases**: Requires Level 15+. Only triggers on a critical hit.

### Knight-errant

- **Files**: `src/scripts/classes/alternate-fighter/subclasses/knight-errant/chivalricMark.ts`, `nobleGuardian.ts`
- **Behavior & Effect**:
  - `chivalricMark`: Triggered on `midi` -> `actor` -> `pass: 'attackRollComplete'`. Creates a 2-turn effect that grants disadvantage to any creature attacking the marked target.
  - `nobleGuardian`: Triggered on `midi` -> `actor` -> `pass: 'sceneApplyDamage'`. Uses an exploit die to provide an AC bonus or resistance to a target.
- **Constraints / Edge Cases**: `chivalricMark` has a 2-turn duration. `nobleGuardian` is a reaction that consumes a reaction and an exploit die.

### Marksman

- **Files**: `src/scripts/classes/alternate-fighter/subclasses/marksman/eliteReflexes.ts`, `tacticalReposition.ts`
- **Behavior & Effect**:
  - `eliteReflexes`: Provides a bonus to Dexterity saving throws and skill checks.
  - `tacticalReposition`: Triggered on `midi` -> `actor` -> `pass: 'rollFinished'`. Performs a synthetic activity roll to allow for repositioning.
- **Constraints / Edge Cases**: `eliteReflexes` is a passive bonus. `tacticalReposition` is a synthetic activity that handles repositioning.

### Master-at-arms

- **Files**: `src/scripts/classes/alternate-fighter/subclasses/master-at-arms/combatTheorist.ts`, `masterfulFocus.ts`
- **Behavior & Effect**:
  - `combatTheorist`: Provides a bonus to Intelligence (History) checks.
  - `masterfulFocus`: Performs synthetic activity on specific items, often used in conjunction with Action Surge or Second Wind.
- **Constraints / Edge Cases**: `combatTheorist` is a passive bonus. `masterfulFocus` enables specific actions/bonuses for items.

### Ronin

- **Files**: `src/scripts/classes/alternate-fighter/subclasses/ronin/lordlyBearing.ts`
- **Behavior & Effect**:
  - `lordlyBearing`: Provides bonuses to History, Insight, Performance, and Persuasion skills when specific "Exiled Courtier" items are equipped.
- **Constraints / Edge Cases**: Bonuses are only applied when the specific items are equipped.

### Runecarver

- **Files**: `src/scripts/classes/alternate-fighter/subclasses/runecarver/elderInsight.ts`, `endRunicMight.ts`, `runeCarving.ts`, `runicMight.ts`, `runicWard.ts`
- **Behavior & Effect**:
  - `elderInsight`: Triggered on `skill` and `check`. Provides an "Exploit Die" to `int`, `wis`, `cha`.
  - `runeCarving`: Manages the state of subclass invocations by unsetting flags on the actor.
  - `runicMight`: Triggered on `midi` -> `actor` -> `pass: 'rest'`. Activates a 60-second effect. It increases the actor's size to Huge (or Large if "Legendary Rune Lord" is active) and provides Strength ability score bonuses and a damage bonus.
  - `runicWard`: Triggered on `midi` -> `actor` -> `pass: 'reaction'`. A reaction that protects a target. It increases the target's AC by the actor's Constitution modifier and can invoke a rune if the actor is out of uses.
- **Constraints / Edge Cases**: `runicMight` duration is 60 seconds. `runicWard` is a reaction. `elderInsight` only provides bonuses to specific ability types.

### Shadowdancer

- **Files**: `src/scripts/classes/alternate-fighter/subclasses/shadowdancer/conjureShade.ts`, `conjureShadeActive.ts`
- **Behavior & Effect**:
  - `conjureShade`: Triggered on `midi` -> `actor` -> `pass: 'conjure'`. Summons a "Shadowdancer Shade" token. The shade has its own teleport, attack, and dismissal activities.
  - `Distance Check`: Shades are destroyed if they move more than 30ft away from the actor (1000ft if "Transfer Consciousness" is used).
  - `Dark Sacrifice`: A reaction that allows the actor to sacrifice a shade to reduce damage from an attack.
- **Constraints / Edge Cases**: `conjureShade` creates a token. `Distance Check` is a constant check on the shade's position. `Dark Sacrifice` is a reaction.

### Sylvan Archer

- **Files**: `src/scripts/classes/alternate-fighter/subclasses/sylvan-archer/enchantedShotPrompt.ts`, `enchantedShotReset.ts`, `enchantedShotSave.ts`
- **Behavior & Effect**:
  - `enchantedShotPrompt`: Triggered on `midi` -> `actor` -> `pass: 'attackRollComplete'`. Upon a successful attack roll, a prompt appears for the player to select one of the various "Enchanted Shot" types (e.g., Banishing, Beguiling, Bursting, Enfeebling, Grasping, Piercing, Umbral, Severing, Technical, Transposing).
  - `Legendary Sylvan Archer`: Allows for selecting multiple targets (within a 20ft radius) for a single "Enchanted Shot" saving throw.
  - `Sylvan Shot`: If active, targets who fail a saving throw from an "Enchanted Shot" take half damage.
  - `Save Mechanic`: Uses a synthetic activity to handle the saving throw, applying the appropriate effects and damage based on the selected shot type.
- **Constraints / Edge Cases**: `enchantedShotPrompt` only triggers on a successful attack roll. `Legendary Sylvan Archer` allows for multiple targets within 20ft. `Sylvan Shot` is a passive effect.
