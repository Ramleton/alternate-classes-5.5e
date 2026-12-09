import CPRMacro, {
  MacroFunction,
  MidiActiveEffect,
} from 'chris-premades/macro.js';
import {
  getRemainingBardicInspiration,
  spendBardicInspiration,
} from '../../class-features/utils.js';

interface GenerateConcentrationChordOfPowerEffectProps {
  name: string;
  targetDisposition?: 'enemy' | 'ally';
  distance?: number;
  handleTurnStartNear?: MacroFunction;
}

const generateConcentrationChordOfPowerEffect = ({
  name,
  targetDisposition,
  distance = 30,
  handleTurnStartNear,
}: GenerateConcentrationChordOfPowerEffectProps) => {
  const formattedName = name
    .split(' ')
    .map((s) => s.capitalize())
    .join('');

  const handleTurnStart: MacroFunction = async ({ trigger: { entity } }) => {
    const {
      utils: { dialogUtils, effectUtils, itemUtils, socketUtils },
    } = chrisPremades;
    const effect = entity as MidiActiveEffect;
    const originItem = (await effectUtils.getOriginItem(
      effect,
    )) as Item<'feat'>;
    const bardicVirtuoso = itemUtils.getItemByIdentifier(
      originItem.actor!,
      'ac55eBardicVirtuoso',
    );
    if (bardicVirtuoso && getRemainingBardicInspiration(originItem.actor!)) {
      const userId = socketUtils.firstOwner(originItem.actor, true);
      const selection = await dialogUtils.confirm(
        name,
        `Use a Bardic Inspiration to make ${name} last until the start of your next turn?`,
        {
          userId,
        },
      );
      if (selection) return await spendBardicInspiration(originItem.actor!, 1);
    }
    await originItem.actor!.endConcentration();
  };

  const macro: CPRMacro = {
    identifier: `ac55e${formattedName}Effect`,
    name: `${name}: Source`,
    source: 'Alternate Classes 5.5e',
    version: '1.0.0',
    rules: 'modern',
    combat: [
      {
        pass: 'turnStart',
        macro: handleTurnStart,
        priority: 50,
      },
    ],
  };

  if (handleTurnStartNear && targetDisposition) {
    macro.combat!.push({
      pass: 'turnStartNear',
      macro: handleTurnStartNear,
      priority: 50,
      distance,
      disposition: targetDisposition,
    });
  }

  return macro;
};

export default generateConcentrationChordOfPowerEffect;
