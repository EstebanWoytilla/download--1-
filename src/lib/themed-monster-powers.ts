// src/lib/themed-monster-powers.ts
/**
 * @fileOverview Data for Themed Monster Powers, inspired by Forge of Foes p.15-21.
 * Each power has an id, name, description (with CR placeholders), and theme.
 * Placeholders:
 *  {{DC_X_PLUS_CR_HALF}}: DC = X + floor(CR/2)
 *  {{DC_X_PLUS_CR_FULL}}: DC = X + CR
 *  {{DMG_CR_X_MULTI}}: floor(CR * X) damage (min 1)
 *  {{DMG_X_PLUS_CR_MULTI_Y}}: X + floor(CR * Y) damage
 *  {{HP_CR_X_MULTI}}: floor(CR * X) HP (min 1)
 *  {{TEMP_HP_X_PLUS_CR_HALF}}: X + floor(CR/2) temporary HP
 *  {{CR_BONUS}}: A bonus equal to CR (min 1)
 */

export interface ThemedMonsterPower {
  id: string;
  name: string;
  description: string;
  theme: string;
}

export const themedMonsterPowers: ThemedMonsterPower[] = [
  // Aberrant (FoF p.15)
  {
    id: 'aberrant-erase-memory',
    name: 'Erase Memory',
    theme: 'Aberrant',
    description:
      'As an action, the creature can attempt to erase the memory of one creature it can see within 30 feet. The target must succeed on a DC {{DC_13_PLUS_CR_HALF}} Wisdom saving throw or lose up to 1 hour of memory. The creature can choose which memories are erased.',
  },
  {
    id: 'aberrant-repulsion',
    name: 'Repulsion',
    theme: 'Aberrant',
    description:
      'As an action, the creature can emit a psychic pulse. Each creature of its choice within 20 feet must succeed on a DC {{DC_13_PLUS_CR_HALF}} Wisdom saving throw or be pushed 10 feet away and be unable to move closer to this creature until the end of its next turn.',
  },
  {
    id: 'aberrant-displace-enemies',
    name: 'Displace Enemies',
    theme: 'Aberrant',
    description:
      'As a bonus action, the creature can choose up to two creatures it can see within 30 feet. Each target must succeed on a DC {{DC_11_PLUS_CR_HALF}} Charisma saving throw or be magically teleported to an unoccupied space the creature can see within 30 feet of itself.',
  },
  {
    id: 'aberrant-adhesive-skin',
    name: 'Adhesive Skin',
    theme: 'Aberrant',
    description:
      'The creature can attempt to grapple a Huge or smaller creature within 5 feet of it as a bonus action. On a hit, the target is grappled (escape DC {{DC_10_PLUS_CR_HALF}}). Until this grapple ends, the target is also restrained.',
  },

  // Draconic (FoF p.17) - Simplified examples focusing on effect
  {
    id: 'draconic-acidic-weapon',
    name: 'Acidic Weapon Aura',
    theme: 'Draconic',
    description:
      'The creature\'s natural weapons or wielded weapons are coated in corrosive acid. When it hits with such a weapon, it deals an extra {{DMG_2_PLUS_CR_MULTI_0.5}} acid damage, and the target\'s AC is reduced by 1 until the end of its next turn.',
  },
  {
    id: 'draconic-armor-of-frost',
    name: 'Armor of Frost',
    theme: 'Draconic',
    description:
      'A magical frost covers the creature. Any creature that hits it with a melee attack while within 5 feet of it takes {{DMG_CR_HALF_MULTI}} cold damage.',
  },

  // Necromantic (FoF p.19)
  {
    id: 'necromantic-aura-of-demise',
    name: 'Aura of Demise',
    theme: 'Necromantic',
    description:
      'Any creature that starts its turn within 10 feet of this creature takes {{DMG_CR_HALF_MULTI}} necrotic damage.',
  },
  {
    id: 'necromantic-undying-allies',
    name: 'Undying Allies',
    theme: 'Necromantic',
    description:
      'When an allied undead creature within 30 feet of this creature is reduced to 0 hit points, it can use its reaction to allow that ally to make one melee attack before it is destroyed.',
  },
  {
    id: 'necromantic-withering-blow',
    name: 'Withering Blow',
    theme: 'Necromantic',
    description:
      'Once per turn, when this creature hits with a melee attack, it can deal an extra {{DMG_CR_1_MULTI}} necrotic damage. The target must also succeed on a DC {{DC_10_PLUS_CR_HALF}} Constitution saving throw or its hit point maximum is reduced by an amount equal to the necrotic damage taken for 1 hour.',
  },

  // Plant/Poison (FoF p.20)
  {
    id: 'plant-poisonous-demise',
    name: 'Poisonous Demise',
    theme: 'Plant/Poison',
    description:
      'When this creature dies, it explodes in a burst of toxic spores. Each creature within 10 feet of it must make a DC {{DC_10_PLUS_CR_HALF}} Constitution saving throw, taking {{DMG_CR_1_MULTI}} poison damage on a failed save, or half as much on a successful one, and be poisoned for 1 minute.',
  },
  {
    id: 'plant-virulent-poison',
    name: 'Virulent Poison',
    theme: 'Plant/Poison',
    description:
      'Creatures hit by this creature\'s attacks that deal poison damage have disadvantage on their saving throws against being poisoned by the attack.',
  },
];

export const themedPowerCategories = Array.from(new Set(themedMonsterPowers.map(p => p.theme))).sort();
