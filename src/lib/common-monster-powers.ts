// src/lib/common-monster-powers.ts
/**
 * @fileOverview Data for Common Monster Powers based on Forge of Foes p.11-12.
 * Each power has an id, name, and description with CR placeholders.
 * Placeholders:
 *  {{DC_X_PLUS_CR_HALF}}: DC = X + floor(CR/2)
 *  {{DC_X_PLUS_CR_FULL}}: DC = X + CR (not used in this set yet, but good to define)
 *  {{DMG_CR_X_MULTI}}: floor(CR * X) damage (min 1). Example: {{DMG_CR_1_MULTI}} for 1xCR damage.
 *  {{DMG_CR_HALF_MULTI}}: floor(CR * 0.5) damage (min 1).
 *  {{HP_CR_X_MULTI}}: floor(CR * X) HP (min 1). Example: {{HP_CR_2_MULTI}} for 2xCR HP.
 *  {{CR_BONUS}}: A bonus equal to CR (min 1).
 *  {{CR_VALUE}}: The numeric CR value
 */

export interface CommonMonsterPower {
  id: string;
  name: string;
  description: string;
}

export const commonMonsterPowers: CommonMonsterPower[] = [
  {
    id: 'damaging-aura',
    name: 'Damaging Aura',
    description:
      "At the start of each of the creature's turns, each creature within 5 feet of it takes {{DMG_CR_1_MULTI}} poison damage (or other type).",
  },
  {
    id: 'damaging-weapon',
    name: 'Damaging Weapon',
    description: 'The creature’s weapon attacks deal an extra {{DMG_CR_1_MULTI}} damage of a chosen type (included in the attack).',
  },
  {
    id: 'defender',
    name: 'Defender',
    description:
      'As a reaction when a creature within 5 feet of this creature is hit by an attack, this creature can magically teleport, or move up to its speed, to an unoccupied space next to the attacker and make one melee attack against the attacker. If the attack hits, it deals an extra {{DMG_CR_1_MULTI}} damage.',
  },
  {
    id: 'delights-in-suffering',
    name: 'Delights in Suffering',
    description:
      'When this creature reduces a character to 0 hit points, this creature gains {{HP_CR_1_MULTI}} temporary hit points and deals an extra {{DMG_CR_1_MULTI}} damage with its next attack.',
  },
  {
    id: 'frenzy',
    name: 'Frenzy',
    description:
      'As a bonus action, this creature can enter a frenzy. While frenzied, it has advantage on attack rolls and deals an extra {{DMG_CR_HALF_MULTI}} damage (minimum 1) with its melee weapon attacks. The frenzy lasts for 1 minute or until this creature is incapacitated.',
  },
  {
    id: 'goes-down-fighting',
    name: 'Goes Down Fighting',
    description:
      'When this creature is reduced to 0 hit points, it can use its reaction to make one melee attack before it falls unconscious.',
  },
  {
    id: 'improvised-ranged-attack',
    name: 'Improvised Ranged Attack',
    description:
      'This creature can make a ranged attack (range 20/60 feet) by throwing a rock, chunk of debris, or other nearby object. On a hit, the attack deals {{DMG_CR_1_MULTI}} bludgeoning damage.',
  },
  {
    id: 'arcane-blast',
    name: 'Arcane Blast',
    description:
      'This creature chooses a point it can see within 60 feet of it. Each creature in a 10-foot-radius sphere centered on that point must make a DC {{DC_10_PLUS_CR_HALF}} Dexterity saving throw, taking {{DMG_CR_2_MULTI}} force damage on a failed save, or half as much damage on a successful one.',
  },
  {
    id: 'lethal',
    name: 'Lethal',
    description: 'This creature deals an extra {{CR_BONUS}} damage with its attacks (included in the attack) and scores a critical hit on a roll of 18–20.',
  },
  {
    id: 'mark-the-target',
    name: 'Mark the Target',
    description:
      'As a bonus action, this creature can mark one creature it can see within 30 feet of it. Until the end of this creature’s next turn, it has advantage on attack rolls against the marked creature, and its attacks against the marked creature deal an extra {{DMG_CR_1_MULTI}} damage.',
  },
  {
    id: 'not-dead-yet',
    name: 'Not Dead Yet (1/Day)',
    description:
      'If this creature is reduced to 0 hit points, it can choose to drop to {{HP_CR_2_MULTI}} hit points instead. This creature can’t use this feature again until it finishes a long rest.',
  },
  {
    id: 'parry-and-riposte',
    name: 'Parry and Riposte',
    description:
      'When a creature this creature can see misses it with a melee attack, this creature can use its reaction to make one melee attack against that creature. If the attack hits, it deals an extra {{DMG_CR_1_MULTI}} damage.',
  },
  {
    id: 'quick-recovery',
    name: 'Quick Recovery (1/Day)',
    description:
      'As a bonus action, this creature can regain {{HP_CR_2_MULTI}} hit points. This creature can’t use this feature again until it finishes a long rest.',
  },
  {
    id: 'refuse-to-surrender',
    name: 'Refuse to Surrender',
    description:
      'While this creature has half its hit points or fewer, its attacks deal an extra {{DMG_CR_1_MULTI}} damage.',
  },
  {
    id: 'reposition',
    name: 'Reposition (1/Day)',
    description:
      'As a bonus action, this creature can teleport, or move up to its speed, to an unoccupied space it can see. This movement doesn’t provoke opportunity attacks.',
  },
  {
    id: 'sneaky',
    name: 'Sneaky',
    description:
      'This creature has advantage on Dexterity (Stealth) checks and can take the Hide action as a bonus action.',
  },
  {
    id: 'spell-fuel',
    name: 'Spell Fuel',
    description:
      'When this creature hits with a melee attack, it can choose to gain one 1st-level spell slot. It can use this spell slot to cast a spell it knows or has prepared. This creature can’t use this feature again until it finishes a short or long rest.',
  },
  {
    id: 'telekinetic-grasp',
    name: 'Telekinetic Grasp',
    description:
      'As a bonus action, this creature can target one creature or object it can see within 30 feet of it. The target must succeed on a DC {{DC_11_PLUS_CR_HALF}} Strength saving throw or be pulled up to 10 feet directly toward this creature.',
  },
  {
    id: 'vanish',
    name: 'Vanish',
    description:
      'As a bonus action, this creature can magically turn invisible until the start of its next turn or until it attacks, makes a damage roll, or forces a creature to make a saving throw. While invisible, this creature has advantage on attack rolls.',
  },
];
