---
alwaysApply: true
---

# Foundry VTT Module Rules

- Module: Alternate Classes 5.5e (`https://github.com/Ramleton/alternate-classes-5.5e`), based on LaserLlama's Alternate Classes.
- Targets: Foundry VTT `v13.351`, `dnd5e` (2024) `v5.3.3`.
- Stack & build: TypeScript, Vite, `pnpm`. Run `pnpm build` after changes when appropriate.
- Always use forward slashes (`/`) in paths.

## Code & Foundry Conventions

- Use `ApplicationV2` and `HandlebarsApplicationMixin` instead of legacy `Application` or `FormApplication`.
- Check `node_modules/@league-of-foundry-developers/foundry-vtt-types` (or local system types) before guessing Hook signatures or Document schemas.
- Put UI strings in `lang/en.json` and look them up via `game.i18n.localize()`.

## Automation Scripts & Reference Examples

- Automation scripts live under `src/scripts/`.
- Bonus to attack rolls: `src/scripts/exploits/1st-degree/precisionStrike.ts`
- Bonus to ability checks / saving throws: `src/scripts/classes/alternate-fighter/subclasses/marksman/eliteReflexes.ts`
