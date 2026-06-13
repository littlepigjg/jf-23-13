import type { Good } from '../types/game';

export const GOODS: Good[] = [
  {
    id: 'ore',
    name: '精炼矿石',
    icon: '⛏️',
    basePrice: 80,
    volatility: 0.35,
    preferredPlanetType: 'industrial',
  },
  {
    id: 'crystal',
    name: '能量水晶',
    icon: '💎',
    basePrice: 220,
    volatility: 0.45,
    preferredPlanetType: 'trade',
  },
  {
    id: 'weapons',
    name: '武器装备',
    icon: '⚔️',
    basePrice: 350,
    volatility: 0.3,
    preferredPlanetType: 'home',
  },
  {
    id: 'medicine',
    name: '医疗物资',
    icon: '💊',
    basePrice: 180,
    volatility: 0.4,
    preferredPlanetType: 'resource',
  },
  {
    id: 'food',
    name: '合成食品',
    icon: '🍱',
    basePrice: 50,
    volatility: 0.25,
    preferredPlanetType: 'industrial',
  },
  {
    id: 'luxury',
    name: '奢侈品',
    icon: '👑',
    basePrice: 500,
    volatility: 0.55,
    preferredPlanetType: 'home',
  },
  {
    id: 'rare_crystal',
    name: '稀有水晶',
    icon: '💠',
    basePrice: 800,
    volatility: 0.6,
    preferredPlanetType: 'trade',
    hidden: true,
  },
  {
    id: 'alien_tech',
    name: '外星科技',
    icon: '🛸',
    basePrice: 1200,
    volatility: 0.7,
    preferredPlanetType: 'industrial',
    hidden: true,
  },
  {
    id: 'genome_sample',
    name: '基因样本',
    icon: '🧬',
    basePrice: 950,
    volatility: 0.65,
    preferredPlanetType: 'resource',
    hidden: true,
  },
];

export const getGood = (id: string): Good | undefined => {
  return GOODS.find((g) => g.id === id);
};
