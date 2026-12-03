const MODULE_ID = 'alternate-classes-55e';
const TEMPLATE = `modules/${MODULE_ID}/assets/templates/recoverExploitDice.hbs`;

Hooks.on('dnd5e.restCompleted', async (actor, result, _) => {
  const exploitData = actor.getFlag(MODULE_ID, 'exploitData') as
    { spent?: number } | undefined;
  if (!exploitData) return;

  const recoveredAmount = exploitData.spent ?? 0;
  if (recoveredAmount <= 0) return;

  await actor.update({
    [`flags.${MODULE_ID}.exploitData.spent`]: 0,
  });

  const renderTemplate =
    foundry.applications?.handlebars?.renderTemplate ??
    globalThis.renderTemplate;

  const content = await renderTemplate(TEMPLATE, {
    actorImg: actor.img,
    actorName: actor.name,
    restType: result.longRest ? 'Long' : 'Short',
    recoveredAmount,
    totalDice: exploitData.max,
    dieSize: exploitData.die, // e.g. "d8"
  });

  await ChatMessage.create({
    content,
    speaker: {},
  });
});
