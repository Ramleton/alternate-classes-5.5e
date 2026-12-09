# Foundry VTT Module Rules

- Module Name: Alternate Classes 5.5e
- Core Version: Foundry VTT v13.351
- Game System: dnd5e (2024) v5.3.3
- Stack: TypeScript, Vite, pnpm. Always run `pnpm build` (or `pnpx tsc --noEmit`) after modifying files to verify there are no type errors.
- Foundry Conventions:
  - Use Foundry's `ApplicationV2` and `HandlebarsApplicationMixin` rather than legacy `Application` or `FormApplication`.
  - Check `node_modules/@league-of-foundry-developers/foundry-vtt-types` (or local system types) before guessing Hook signatures or Document schemas.
  - Keep all UI strings in `lang/en.json` and retrieve them with `game.i18n.localize()`.
  - All custom scripts used in automation can be found in src/scripts/**
- This module is based off LaserLlama's "Alternate Classes" work
- Github Repository: https://github.com/Ramleton/alternate-classes-5.5e
