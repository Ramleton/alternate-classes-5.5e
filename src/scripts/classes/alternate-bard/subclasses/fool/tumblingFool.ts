import { runActivity } from 'automation/utils.js';
import CPRMacro, { MidiMacroFunction } from 'chris-premades/macro.js';
import {
  getRemainingBardicInspiration,
  spendBardicInspiration,
} from '../../class-features/utils.js';

const handle: MidiMacroFunction = async ({ trigger: { entity, token } }) => {
  const feat = entity as Item<'feat'>;
  const {
    Teleport,
    utils: { dialogUtils, genericUtils, itemUtils, socketUtils },
  } = chrisPremades;
  const wondrousTumbler = itemUtils.getItemByIdentifier(
    feat.actor!,
    'ac55eWondrousTumbler',
  ) as Item<'feat'>;
  if (!wondrousTumbler) return;
  if (
    !wondrousTumbler.system.uses?.value &&
    !getRemainingBardicInspiration(feat.actor!)
  )
    return;
  const userId = socketUtils.firstOwner(feat.actor!, true);
  const selection = await dialogUtils.confirmUseItem(wondrousTumbler, {
    userId,
  });
  if (!selection) return;
  await runActivity(wondrousTumbler, 'use', [token]);
  await Teleport.target(token, token, { range: 30 });
  if (wondrousTumbler.system.uses?.value) {
    await genericUtils.update(wondrousTumbler, { 'system.uses.spent': 1 });
  } else {
    await spendBardicInspiration(feat.actor!, 1);
  }
};

const macro: CPRMacro = {
  identifier: 'ac55eTumblingFool',
  name: 'Tumbling Fool',
  source: 'Alternate Classes 5.5e',
  version: '1.0.0',
  rules: 'modern',
  midi: {
    item: [
      {
        pass: 'rollFinished',
        macro: handle,
        priority: 10,
        activities: ['use'],
      },
    ],
  },
};

export default macro;
