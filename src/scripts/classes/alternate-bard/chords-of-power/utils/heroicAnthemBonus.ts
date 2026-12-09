const TARGET_IDENTIFIER = 'heroicAnthemTargetEffect';
const BONUS_EFFECT_NAME = 'Heroic Anthem: Bonus';
const FLAG_SCOPE = 'alternate-classes-55e';
const FLAG_KEY = 'chords.heroicAnthem.targets';
const RANGE = 30;

export const rememberHeroicAnthemTargets = async (
  item: Item<'feat'>,
  tokens: Token[],
) => {
  const {
    utils: { genericUtils },
  } = chrisPremades;
  await genericUtils.setFlag(
    item.actor!,
    FLAG_SCOPE,
    FLAG_KEY,
    tokens.map((t) => t.document.uuid),
  );
};

export const grantHeroicAnthemBonus = async (
  item: Item<'feat'>,
  tokens: Token[],
) => {
  const {
    utils: { effectUtils },
  } = chrisPremades;
  const bonus = Math.max(1, item.actor!.system.abilities.cha.mod);

  for (const token of tokens) {
    const actor = token.actor;
    // Approximates "can hear you"; walls and Silence aren't modelled
    if (!actor || actor.statuses.has('deafened')) continue;

    await effectUtils.createEffect(
      actor,
      {
        name: BONUS_EFFECT_NAME,
        origin: item.uuid,
        img: item.img,
        duration: null,
        changes: [
          {
            key: 'flags.automated-conditions-5e.damage.bonus',
            mode: 0,
            value: `bonus=${bonus}; once`,
            priority: 20,
          },
        ],
      },
      {
        concentrationItem: item,
        rules: 'modern',
        identifier: TARGET_IDENTIFIER,
      },
    );
  }
};

// Removes this bard's unused bonuses. Matching on origin keeps it from
// touching a bonus granted by a different bard's Heroic Anthem.
const clearHeroicAnthemBonus = async (
  item: Item<'feat'>,
  tokenDocs: TokenDocument[],
) => {
  for (const doc of tokenDocs) {
    const stale = doc.actor?.effects.filter(
      (e) => e.origin === item.uuid && e.name === BONUS_EFFECT_NAME,
    );
    for (const effect of stale ?? []) await effect.delete();
  }
};

export const refreshHeroicAnthemBonus = async (item: Item<'feat'>) => {
  const {
    utils: { tokenUtils },
  } = chrisPremades;
  const bard = item.actor!;
  const bardToken = bard.getActiveTokens()[0];
  if (!bardToken) return;

  const uuids = (foundry.utils.getProperty(
    bard.flags,
    `${FLAG_SCOPE}.${FLAG_KEY}`,
  ) ?? []) as string[];

  const tokenDocs = uuids
    .map((uuid) => fromUuidSync(uuid) as TokenDocument | null)
    .filter((d): d is TokenDocument => !!d);

  await clearHeroicAnthemBonus(item, tokenDocs);

  const eligible = tokenDocs
    .map((d) => d.object)
    .filter((t): t is Token => !!t)
    .filter((t) => tokenUtils.getDistance(bardToken, t) <= RANGE);

  await grantHeroicAnthemBonus(item, eligible);
};
