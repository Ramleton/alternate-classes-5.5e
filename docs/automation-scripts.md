# Architecture Documentation - Automation Scripts

This document describes the purpose, behavior, and constraints of the automation scripts located in `src/scripts/automation/`.

## acBoostMacroFactory.ts
- **How it works / Entry points / Hooks**: A macro factory that generates a `CPRMacro` for AC boosts. It uses a three-stage callback system:
    - `preCallback`: Validates the condition for the boost (e.g., actor has not used the reaction, target is visible, and there are hit targets).
    - `duringCallback`: Calculates the boosted AC, compares it against the attack roll, and aborts the workflow if the hit is prevented.
    - `postCallback`: Marks the reaction as "used" on the actor after a successful trigger.
- **Feature / Behavior**: Provides functionality for feats or class features that grant an AC boost when the character is attacked.
- **Constraints / Edge Cases / [WHY: ...]**: The workflow is aborted only if the attack total is strictly less than the boosted AC.

## constants.ts
- **How it works / Entry points / Hooks**: Exports a record of package IDs for various content types (actors, classes, origins, equipment, feats, journals).
- **Feature / Behavior**: Centralizes unique identifiers for data structures and assets within the module.
- **Constraints / Edge Cases / [WHY: ...]**: N/A.

## effectUtils.ts
- **How it works / Entry points / Hooks**: Contains utility functions for generating and applying complex effects:
    - `generateOverTimeEffectValue`: Constructs the data string for `midi-qol` over-time effects.
    - `generateOverTimeEffectChange`: Creates the change object for over-time effects.
    - `applySourceTargetInterdependentEffects`: Creates a source effect and a target effect simultaneously.
- **Feature / Behavior**: Handles complex effect logic such as over-time statuses and "trade-off" features where both the source and target receive effects.
- **Constraints / Edge Cases / [WHY: ...]**: `applySourceTargetInterdependentEffects` assumes a hierarchical relationship where the source effect is the parent of the target effect.

## infoCheckMacroFactory.ts
- **How it works / Entry points / Hooks**: A macro factory for "Eye for Talent" style features. It creates a macro that triggers on `rollFinished` for a feat.
    - `preCheck`: Runs before the check activity.
    - `postCheck`: Runs after the check activity, providing a success boolean.
    - `checkOptions`: A list of different pieces of information to display (e.g., AC, Ability Scores, Senses).
- **Feature / Behavior**: Provides an information-gathering mechanic where a character can sense specific details about a target.
- **Constraints / Edge Cases / [WHY: ...]**: The ability score extraction relies on a hardcoded mapping of ability keys (`cha`, `con`, etc.) to their full names. The DC for the information check is automatically calculated as 8 + the target's level/CR.

## spellUtils.ts
- **How it works / Entry points / Hooks**: Utilities for managing advanced spell slot mechanics:
    - `getSpellData`: Extracts slot information from the actor's system.
    - `spendSpellSlot`: Updates the actor's spell slot values.
    - `promptSpellSlotRecovery`: A complex UI interaction using `DialogV2` to let users choose which slots to "recover" based on a budget.
    - `applySpellSlotRecovery`: Updates the actor's system with the chosen recovery values.
- **Feature / Behavior**: Handles advanced spell slot mechanics, specifically "partial recovery" and "budget-based recovery" for Alternate Classes.
- **Constraints / Edge Cases / [WHY: ...]**: Uses a specific `ac55eSpell` type for tracking. The recovery dialog relies on `midi-qol` data structures to ensure compatibility with the core system.

## utils.ts
- **How it works / Entry points / Hooks**: Helper functions for common automation tasks:
    - `runActivity`: Executes an activity and returns a workflow.
    - `getActivityData`: Gets activity data and duplicates it for use in workflows.
    - `getDamageDetailForToken`: Retrieves specific damage details for a target token.
- **Feature / Behavior**: Provides low-level building blocks for other automation scripts.
- **Constraints / Edge Cases / [WHY: ...]**: `runActivity` uses `midi-qol`'s `syntheticActivityRoll` to ensure consistency with the system's underlying mechanics.

## weaponUtils.ts
- **How it works / Entry points / Hooks**: Helpers for identifying and selecting weapons:
    - `getMeleeWeapons` / `getRangedWeapons`: Filters actor items by equipped status and type.
    - `getValidWeapons`: Combines melee and ranged weapons based on distance.
    - `promptSelectWeapon`: Shows a dialog for the user to choose a weapon if multiple are valid.
    - `hitCheck`, `attackHitCheck`, etc.: Predicate functions for checking attack conditions.
- **Feature / Behavior**: Manages weapon selection and validation, especially for features that grant access to specific weapon types.
- **Constraints / Edge Cases / [WHY: ...]**: `getTokensInMeleeWeaponReach` uses `findNearby` with `includeIncapacitated: true` to ensure targets are detected correctly even when incapacitated.

## workflowUtils.ts
- **How it works / Entry points / Hooks**: Manages custom data on the `Workflow` object:
    - `getWorkflowProperty`: Retrieves a property from a specific namespace (`alternate-classes-55e`).
    - `setWorkflowProperty`: Sets a property in the same namespace.
- **Feature / Behavior**: Provides a way to store and retrieve module-specific state during a workflow.
- **Constraints / Edge Cases / [WHY: ...]**: Uses a namespaced key to avoid conflicts with other modules and the core system.

