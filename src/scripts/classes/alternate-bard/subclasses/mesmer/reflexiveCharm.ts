import acBoostMacroFactory, {
  ACBoostCallback,
  PostCallback,
  PreACBoostCallback,
} from 'automation/acBoostMacroFactory.js';
import {
  getBardicInspirationDie,
  getRemainingBardicInspiration,
  spendBardicInspiration,
} from '../../class-features/utils.js';

const preCallback: PreACBoostCallback = async ({ feat, token, workflow }) => {
  const {
    utils: { effectUtils, tokenUtils },
  } = chrisPremades;
  if (!tokenUtils.canSee(workflow.token!, token)) return false;
  const glamorousMantle = effectUtils.getEffectByIdentifier(
    feat.actor!,
    'ac55eGlamorousMantle',
  );
  if (!glamorousMantle && !getRemainingBardicInspiration(feat.actor!))
    return false;
  return true;
};

const acBoostCallback: ACBoostCallback = async ({ feat }) => {
  const {
    utils: { genericUtils, rollUtils },
  } = chrisPremades;
  const bardicInspirationDie = getBardicInspirationDie(feat.actor!);
  const res = await rollUtils.rollDice(bardicInspirationDie.formula, {
    chatMessage: true,
    entity: feat.actor!,
    flavor: 'Reflexive Charm: AC Boost',
  });
  await genericUtils.sleep(1000);
  return res.roll.total;
};

const postCallback: PostCallback = async ({ feat }) => {
  const {
    utils: { effectUtils },
  } = chrisPremades;
  const glamorousMantle = effectUtils.getEffectByIdentifier(
    feat.actor!,
    'ac55eGlamorousMantle',
  );
  if (glamorousMantle) return;
  await spendBardicInspiration(feat.actor!, 1);
};

export default acBoostMacroFactory({
  identifier: 'ac55eReflexiveCharm',
  name: 'Mesmer: Reflexive Charm',
  preCallback,
  acBoostCallback,
  postCallback,
});
