
// src/lib/cr-benchmarks.ts
/**
 * @fileOverview Benchmark statistics for monsters by Challenge Rating.
 * Based on D&D 5e DMG p. 274 "Monster Statistics by Challenge Rating".
 */

export interface CRBenchmarkStats {
  hp: string; // e.g., "1-6" or "70-85"
  ac: number;
  attackBonus: number;
  damagePerRound: string; // e.g., "0-1" or "36-41"
  saveDc: number;
}

export const crBenchmarks: Record<string, CRBenchmarkStats> = {
  '0': { hp: '1-6', ac: 13, attackBonus: 3, damagePerRound: '0-1', saveDc: 13 },
  '1/8': { hp: '7-35', ac: 13, attackBonus: 3, damagePerRound: '2-3', saveDc: 13 },
  '1/4': { hp: '36-49', ac: 13, attackBonus: 3, damagePerRound: '4-5', saveDc: 13 },
  '1/2': { hp: '50-70', ac: 13, attackBonus: 3, damagePerRound: '6-8', saveDc: 13 },
  '1': { hp: '71-85', ac: 13, attackBonus: 3, damagePerRound: '9-14', saveDc: 13 },
  '2': { hp: '86-100', ac: 13, attackBonus: 3, damagePerRound: '15-20', saveDc: 13 },
  '3': { hp: '101-115', ac: 13, attackBonus: 4, damagePerRound: '21-26', saveDc: 13 },
  '4': { hp: '116-130', ac: 14, attackBonus: 5, damagePerRound: '27-32', saveDc: 14 },
  '5': { hp: '131-145', ac: 15, attackBonus: 6, damagePerRound: '33-38', saveDc: 15 },
  '6': { hp: '146-160', ac: 15, attackBonus: 6, damagePerRound: '39-44', saveDc: 15 },
  '7': { hp: '161-175', ac: 15, attackBonus: 6, damagePerRound: '45-50', saveDc: 15 },
  '8': { hp: '176-190', ac: 16, attackBonus: 7, damagePerRound: '51-56', saveDc: 16 },
  '9': { hp: '191-205', ac: 16, attackBonus: 7, damagePerRound: '57-62', saveDc: 16 },
  '10': { hp: '206-220', ac: 17, attackBonus: 7, damagePerRound: '63-68', saveDc: 16 },
  '11': { hp: '221-235', ac: 17, attackBonus: 8, damagePerRound: '69-74', saveDc: 17 },
  '12': { hp: '236-250', ac: 17, attackBonus: 8, damagePerRound: '75-80', saveDc: 17 },
  '13': { hp: '251-265', ac: 18, attackBonus: 8, damagePerRound: '81-86', saveDc: 18 },
  '14': { hp: '266-280', ac: 18, attackBonus: 8, damagePerRound: '87-92', saveDc: 18 },
  '15': { hp: '281-295', ac: 18, attackBonus: 8, damagePerRound: '93-98', saveDc: 18 },
  '16': { hp: '296-310', ac: 18, attackBonus: 9, damagePerRound: '99-104', saveDc: 18 },
  '17': { hp: '311-325', ac: 19, attackBonus: 10, damagePerRound: '105-110', saveDc: 19 },
  '18': { hp: '326-340', ac: 19, attackBonus: 10, damagePerRound: '111-116', saveDc: 19 },
  '19': { hp: '341-355', ac: 19, attackBonus: 10, damagePerRound: '117-122', saveDc: 19 },
  '20': { hp: '356-400', ac: 19, attackBonus: 10, damagePerRound: '123-140', saveDc: 19 },
  '21': { hp: '401-445', ac: 19, attackBonus: 11, damagePerRound: '141-158', saveDc: 20 },
  '22': { hp: '446-490', ac: 19, attackBonus: 11, damagePerRound: '159-176', saveDc: 20 },
  '23': { hp: '491-535', ac: 19, attackBonus: 11, damagePerRound: '177-194', saveDc: 20 },
  '24': { hp: '536-580', ac: 19, attackBonus: 12, damagePerRound: '195-212', saveDc: 21 },
  '25': { hp: '581-625', ac: 19, attackBonus: 12, damagePerRound: '213-230', saveDc: 21 },
  '26': { hp: '626-670', ac: 19, attackBonus: 12, damagePerRound: '231-248', saveDc: 21 },
  '27': { hp: '671-715', ac: 19, attackBonus: 13, damagePerRound: '249-266', saveDc: 22 },
  '28': { hp: '716-760', ac: 19, attackBonus: 13, damagePerRound: '267-284', saveDc: 22 },
  '29': { hp: '761-805', ac: 19, attackBonus: 13, damagePerRound: '285-302', saveDc: 22 },
  '30': { hp: '806-850', ac: 19, attackBonus: 14, damagePerRound: '303-320', saveDc: 23 },
};
