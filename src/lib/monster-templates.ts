
// src/lib/monster-templates.ts
/**
 * @fileOverview Data for Monster Type Templates.
 * Base traits and specific powers are included.
 * Specific powers use CR placeholders.
 * Placeholders:
 *  {{DC_X_PLUS_CR_HALF}}: DC = X + floor(CR/2)
 *  {{DC_X_PLUS_CR_FULL}}: DC = X + floor(CR)
 *  {{DMG_CR_X_MULTI}}: floor(CR * X) damage (min 1)
 *  {{DMG_X_PLUS_CR_MULTI_Y}}: X + floor(CR * Y) damage (min X)
 *  {{HP_CR_X_MULTI}}: floor(CR * X) HP (min 1)
 *  {{TEMP_HP_X_PLUS_CR_HALF}}: X + floor(CR/2) temporary HP (min X)
 *  {{CR_BONUS}}: A bonus equal to CR (min 1, typically for to-hit or damage)
 *  {{CR_VALUE}}: The numeric CR value itself
 */

export interface MonsterTemplateTrait {
  name: string;
  description: string; // Original description with placeholders
}

export interface MonsterTemplatePower {
  id: string; // Unique ID for the power
  name: string;
  description: string; // Original description with placeholders
}

export interface MonsterTemplate {
  senses?: string[];
  languages?: string[];
  damageVulnerabilities?: string[];
  damageResistances?: string[];
  damageImmunities?: string[];
  conditionImmunities?: string[];
  baseTraits: MonsterTemplateTrait[];
  specificPowers?: MonsterTemplatePower[];
}

export const monsterTemplates: Record<string, MonsterTemplate> = {
  Aberration: {
    senses: ['Darkvision 60 ft.'],
    languages: ['Deep Speech', 'Telepathy 120 ft.'],
    damageResistances: ['Psychic'],
    baseTraits: [
      { name: 'Aberrant Mind', description: 'The aberration has advantage on saving throws against being charmed or frightened.' },
    ],
    specificPowers: [
      { id: 'aberration_tentacle_lash', name: 'Tentacle Lash', description: 'Melee Weapon Attack: +{{CR_BONUS}} to hit, reach 10 ft., one target. Hit: {{DMG_CR_1_MULTI}} bludgeoning damage plus {{DMG_CR_HALF_MULTI}} psychic damage. If the target is a creature, it must succeed on a DC {{DC_10_PLUS_CR_HALF}} Strength saving throw or be grappled (escape DC {{DC_10_PLUS_CR_HALF}}).'},
      { id: 'aberration_mind_blast', name: 'Mind Blast (Recharge 5-6)', description: 'The aberration emits psychic energy in a 60-foot cone. Each creature in that area must succeed on a DC {{DC_12_PLUS_CR_HALF}} Intelligence saving throw or take {{DMG_CR_3_MULTI}} psychic damage and be stunned for 1 minute. A creature can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success.'},
    ],
  },
  Beast: {
    senses: ['Darkvision 30 ft.', 'Keen Smell (Adv. on Wisdom (Perception) checks that rely on smell)'],
    languages: [],
    baseTraits: [
      { name: 'Pack Tactics', description: 'The beast has advantage on an attack roll against a creature if at least one of the beast\'s allies is within 5 feet of the creature and the ally isn\'t incapacitated.' },
    ],
    specificPowers: [
       { id: 'beast_pounce', name: 'Pounce', description: 'If the beast moves at least 20 feet straight toward a creature and then hits it with a claw attack on the same turn, that target must succeed on a DC {{DC_10_PLUS_CR_HALF}} Strength saving throw or be knocked prone. If the target is prone, the beast can make one bite attack against it as a bonus action.' },
       { id: 'beast_rampage', name: 'Rampage', description: 'When the beast reduces a creature to 0 hit points with a melee attack on its turn, the beast can take a bonus action to move up to half its speed and make a bite attack.'}
    ]
  },
  Celestial: {
    senses: ['Darkvision 120 ft.', 'Truesight 60 ft.'],
    damageResistances: ['Radiant', 'Necrotic', 'Bludgeoning, piercing, and slashing from nonmagical attacks'],
    conditionImmunities: ['Charmed', 'Exhaustion', 'Frightened'],
    languages: ['All', 'Telepathy 120 ft.'],
    baseTraits: [
      { name: 'Angelic Weapons', description: 'The celestial\'s weapon attacks are magical. When the celestial hits with any weapon, the weapon deals an extra {{DMG_CR_1_MULTI}} radiant damage (included in the attack).'},
      { name: 'Divine Awareness', description: 'The celestial knows if it hears a lie.'}
    ],
    specificPowers: [
      { id: 'celestial_healing_touch', name: 'Healing Touch (3/Day)', description: 'The celestial touches another creature. The target magically regains {{HP_CR_2_MULTI}} hit points and is freed from any curse, disease, poison, blindness, or deafness.' },
      { id: 'celestial_divine_smite', name: 'Divine Smite (Recharge 5-6)', description: 'As a bonus action, the celestial can imbue its weapon with divine power. The next time it hits with a melee weapon attack, the attack deals an extra {{DMG_CR_3_MULTI}} radiant damage.'}
    ]
  },
  Construct: {
    senses: ['Darkvision 60 ft.'],
    damageImmunities: ['Poison', 'Psychic'],
    conditionImmunities: ['Charmed', 'Exhaustion', 'Frightened', 'Paralyzed', 'Petrified', 'Poisoned'],
    languages: ['Understands languages of its creator but can\'t speak'],
    baseTraits: [
      { name: 'Immutable Form', description: 'The construct is immune to any spell or effect that would alter its form.' },
      { name: 'Magic Resistance', description: 'The construct has advantage on saving throws against spells and other magical effects.' },
    ],
    specificPowers: [
      { id: 'construct_force_field', name: 'Force Field (Recharge 6)', description: 'As a bonus action, the construct can create a shimmering force field around itself, gaining {{TEMP_HP_5_PLUS_CR_HALF}} temporary hit points for 1 hour.'},
      { id: 'construct_siege_monster', name: 'Siege Monster', description: 'The construct deals double damage to objects and structures.'}
    ]
  },
  Dragon: {
    senses: ['Blindsight 60 ft.', 'Darkvision 120 ft.'],
    languages: ['Common', 'Draconic'],
    baseTraits: [
        { name: 'Legendary Resistance (3/Day)', description: 'If the dragon fails a saving throw, it can choose to succeed instead.' },
    ],
    specificPowers: [
        { id: 'dragon_breath_weapon', name: 'Breath Weapon (Recharge 5-6)', description: 'The dragon exhales elemental energy in a 60-foot cone (or 100-foot line). Each creature in that area must make a DC {{DC_12_PLUS_CR_FULL}} Dexterity saving throw, taking {{DMG_CR_4_MULTI}} damage of a type appropriate to the dragon (acid, cold, fire, lightning, or poison) on a failed save, or half as much damage on a successful one.' },
        { id: 'dragon_frightful_presence', name: 'Frightful Presence', description: 'Each creature of the dragon\'s choice that is within 120 feet of the dragon and aware of it must succeed on a DC {{DC_11_PLUS_CR_HALF}} Wisdom saving throw or become frightened for 1 minute. A creature can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success. If a creature\'s saving throw is successful or the effect ends for it, the creature is immune to the dragon\'s Frightful Presence for the next 24 hours.'}
    ]
  },
  Elemental: {
    senses: ['Darkvision 60 ft.'],
    damageResistances: ['Bludgeoning, piercing, and slashing from nonmagical attacks'], // Varies by elemental
    damageImmunities: ['Poison'], // Varies
    conditionImmunities: ['Exhaustion', 'Grappled', 'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Unconscious'],
    languages: ['Primordial (usually Aquan, Auran, Ignan, or Terran)'],
    baseTraits: [
      { name: 'Elemental Demise', description: 'If the elemental dies, its body disintegrates into a harmless shower of its element (ash, water, steam, etc.).' },
      { name: 'Siege Monster', description: 'The elemental deals double damage to objects and structures.'}
    ],
    specificPowers: [
      { id: 'elemental_slam', name: 'Elemental Slam', description: 'Melee Weapon Attack: +{{CR_BONUS}} to hit, reach 5 ft., one target. Hit: {{DMG_CR_2_MULTI}} bludgeoning damage plus {{DMG_CR_1_MULTI}} elemental damage (matching the elemental type, e.g., fire, cold, thunder).' }
    ]
  },
  Fey: {
    senses: ['Darkvision 60 ft.'],
    languages: ['Common', 'Elvish', 'Sylvan'],
    baseTraits: [
      { name: 'Magic Resistance', description: 'The fey has advantage on saving throws against spells and other magical effects.' },
      { name: 'Fey Ancestry', description: 'The fey has advantage on saving throws against being charmed, and magic can\'t put the fey to sleep.'}
    ],
    specificPowers: [
      { id: 'fey_charm', name: 'Fey Charm (1/Day)', description: 'The fey targets one humanoid it can see within 30 feet of it. If the target can see the fey, it must succeed on a DC {{DC_10_PLUS_CR_HALF}} Wisdom saving throw or be magically charmed for 24 hours. The charmed target regards the fey as a trusted friend to be heeded and protected. Although the target isn\'t under the fey\'s control, it takes the fey\'s requests or actions in the most favorable way it can.'},
      { id: 'fey_misty_step', name: 'Misty Step (Recharge 4-6)', description: 'As a bonus action, the fey can teleport up to 30 feet to an unoccupied space it can see.'}
    ]
  },
  Fiend: {
    senses: ['Darkvision 120 ft.'],
    damageResistances: ['Cold', 'Bludgeoning, piercing, and slashing from nonmagical attacks that aren\'t silvered'],
    damageImmunities: ['Fire', 'Poison'],
    conditionImmunities: ['Poisoned'],
    languages: ['Infernal', 'Abyssal', 'Telepathy 120 ft.'],
    baseTraits: [
      { name: 'Devil\'s Sight', description: 'Magical darkness doesn\'t impede the fiend\'s darkvision.'},
      { name: 'Magic Resistance', description: 'The fiend has advantage on saving throws against spells and other magical effects.' },
    ],
    specificPowers: [
        { id: 'fiend_fiendish_smite', name: 'Fiendish Smite', description: 'Once per turn, when the fiend hits a creature with a melee weapon attack, it can deal an extra {{DMG_CR_2_MULTI}} fire damage (for devils) or necrotic damage (for demons).'},
        { id: 'fiend_summon_lesser_fiend', name: 'Summon Lesser Fiend (1/Day)', description: 'The fiend attempts to summon 1d4 imps or quasits (DM\'s choice). The summoned fiends appear in unoccupied spaces within 60 feet of their summoner, act as allies of their summoner, and can\'t summon other fiends. They remain for 10 minutes, until they or their summoner dies, or until their summoner dismisses them as an action.'}
    ]
  },
  Giant: {
    senses: ['Low-light vision'], // Varies
    languages: ['Common', 'Giant'],
    baseTraits: [
        { name: 'Powerful Build', description: 'The giant counts as one size larger when determining its carrying capacity and the weight it can push, drag, or lift.'},
    ],
    specificPowers: [
        { id: 'giant_rock_throw', name: 'Rock Throw', description: 'Ranged Weapon Attack: +{{CR_BONUS}} to hit, range 60/240 ft., one target. Hit: {{DMG_CR_3_MULTI}} bludgeoning damage. If the target is a creature, it must succeed on a DC {{DC_12_PLUS_CR_HALF}} Strength saving throw or be knocked prone.'},
        { id: 'giant_stomp', name: 'Stomp (Recharge 5-6)', description: 'The giant slams its foot on the ground. Each creature on the ground within 10 feet of the giant must succeed on a DC {{DC_11_PLUS_CR_FULL}} Dexterity saving throw or take {{DMG_CR_2_MULTI}} bludgeoning damage and be knocked prone.'}
    ]
  },
  Humanoid: { // Generic, expect further customization
    senses: [],
    languages: ['Common', 'plus one other'],
    baseTraits: [
        { name: 'Versatile', description: 'This humanoid is adaptable and can quickly learn new skills if the story demands.'}
    ],
    specificPowers: [
        { id: 'humanoid_coordinated_attack', name: 'Coordinated Attack', description: 'If an ally is within 5 feet of the target, this humanoid deals an extra {{DMG_CR_HALF_MULTI}} damage on its weapon attacks against that target.'},
        { id: 'humanoid_rally_cry', name: 'Rally Cry (1/Day)', description: 'As a bonus action, the humanoid can shout a rally cry. Each allied creature within 30 feet that can hear it gains {{TEMP_HP_5_PLUS_CR_HALF}} temporary hit points.'}
    ]
  },
  Monstrosity: { // Very varied category
    senses: ['Darkvision 60 ft.'],
    languages: [],
    baseTraits: [
      { name: 'Keen Senses', description: 'The monstrosity has advantage on Wisdom (Perception) checks that rely on sight, hearing, or smell (choose one or more as appropriate).'},
    ],
    specificPowers: [
        { id: 'monstrosity_feral_leap', name: 'Feral Leap', description: 'As a bonus action, the monstrosity can jump up to half its movement speed.'},
        { id: 'monstrosity_terrifying_roar', name: 'Terrifying Roar (Recharge 6)', description: 'The monstrosity emits a terrifying roar. Each creature within 30 feet of it that can hear it must succeed on a DC {{DC_10_PLUS_CR_HALF}} Wisdom saving throw or become frightened of the monstrosity for 1 minute. A frightened creature can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success.'}
    ]
  },
  Ooze: {
    senses: ['Blindsight 60 ft. (blind beyond this radius)'],
    damageResistances: ['Acid', 'Cold', 'Lightning'],
    conditionImmunities: ['Blinded', 'Charmed', 'Deafened', 'Exhaustion', 'Frightened', 'Prone'],
    languages: [],
    baseTraits: [
        { name: 'Amorphous', description: 'The ooze can move through a space as narrow as 1 inch wide without squeezing.'},
        { name: 'Spider Climb', description: 'The ooze can climb difficult surfaces, including upside down on ceilings, without needing to make an ability check.'}
    ],
    specificPowers: [
        { id: 'ooze_pseudopod_slam', name: 'Pseudopod Slam', description: 'Melee Weapon Attack: +{{CR_BONUS}} to hit, reach 5 ft., one target. Hit: {{DMG_CR_1_MULTI}} bludgeoning damage plus {{DMG_CR_1_MULTI}} acid damage. The target\'s AC is reduced by 1 until the end of its next turn if it is wearing nonmagical metal armor.'},
        { id: 'ooze_engulf', name: 'Engulf', description: 'The ooze moves up to its speed. While doing so, it can enter Large or smaller creatures\' spaces. Whenever the ooze enters a creature\'s space, the creature must make a DC {{DC_10_PLUS_CR_HALF}} Dexterity saving throw. On a successful save, the creature can choose to be pushed 5 feet back or to the side of the ooze. A creature that chooses not to be pushed suffers the consequences of a failed saving throw. On a failed save, the ooze enters the creature\'s space, and the creature takes {{DMG_CR_1_MULTI}} acid damage and is engulfed. The engulfed creature can\'t breathe, is restrained, and takes {{DMG_CR_2_MULTI}} acid damage at the start of each of the ooze\'s turns. When the ooze moves, the engulfed creature moves with it. An engulfed creature can try to escape by taking an action to make a DC {{DC_10_PLUS_CR_HALF}} Strength check. On a success, the creature escapes and enters a space of its choice within 5 feet of the ooze.'}
    ]
  },
  Plant: {
    senses: ['Darkvision 60 ft.'],
    damageVulnerabilities: ['Fire'],
    damageResistances: ['Bludgeoning', 'Piercing'],
    conditionImmunities: ['Blinded', 'Deafened', 'Exhaustion', 'Frightened'],
    languages: ['Understands Sylvan but can\'t speak (usually)'],
    baseTraits: [
        { name: 'False Appearance', description: 'While the plant remains motionless, it is indistinguishable from a normal plant of its type.'}
    ],
    specificPowers: [
        { id: 'plant_entangling_vines', name: 'Entangling Vines (Recharge 4-6)', description: 'Grasping roots and vines sprout in a 20-foot radius centered on the plant. For 1 minute, that area is difficult terrain. A creature in the area when the vines appear must make a DC {{DC_10_PLUS_CR_HALF}} Strength saving throw or be restrained by the entangling vines. A creature restrained by the vines can use its action to make a DC {{DC_10_PLUS_CR_HALF}} Strength check, freeing itself on a success.'},
        { id: 'plant_poison_spores', name: 'Poison Spores (1/Day)', description: 'The plant releases a cloud of poisonous spores in a 15-foot cone. Each creature in that area must make a DC {{DC_10_PLUS_CR_HALF}} Constitution saving throw or be poisoned for 1 hour. While poisoned in this way, the creature takes {{DMG_CR_HALF_MULTI}} poison damage at the start of each of its turns.'}
    ]
  },
  Undead: {
    senses: ['Darkvision 60 ft.'],
    damageResistances: ['Necrotic'],
    damageImmunities: ['Poison'],
    conditionImmunities: ['Exhaustion', 'Poisoned'],
    languages: ['Understands languages it knew in life but can\'t speak (usually)'],
    baseTraits: [
      { name: 'Undead Fortitude', description: 'If damage reduces the undead to 0 hit points, it must make a Constitution saving throw with a DC of 5 + the damage taken, unless the damage is radiant or from a critical hit. On a success, the undead drops to 1 hit point instead.' },
      { name: 'Turn Resistance', description: 'The undead has advantage on saving throws against any effect that turns undead.' },
    ],
    specificPowers: [
      { id: 'undead_life_drain', name: 'Life Drain', description: 'Melee Weapon Attack: +{{CR_BONUS}} to hit, reach 5 ft., one creature. Hit: {{DMG_CR_1_MULTI}} necrotic damage. The target must succeed on a DC {{DC_10_PLUS_CR_HALF}} Constitution saving throw or its hit point maximum is reduced by an amount equal to the damage taken. This reduction lasts until the target finishes a long rest. The target dies if this effect reduces its hit point maximum to 0.' },
      { id: 'undead_frightening_gaze', name: 'Frightening Gaze (Recharge 6)', description: 'The undead targets one creature it can see within 30 feet of it. If the target can see the undead, it must succeed on a DC {{DC_10_PLUS_CR_HALF}} Wisdom saving throw or be frightened for 1 minute. The frightened target can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success.'}
    ],
  },
};
