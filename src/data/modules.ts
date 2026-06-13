import type { Module, ModuleType, ScannerTier } from '../types/game';

const calcModuleCost = (base: number, tier: number): number => {
  return Math.round(base * Math.pow(1.9, tier - 1));
};

const createModule = (
  type: ModuleType,
  tier: number,
  name: string,
  icon: string,
  description: string,
  basePrice: number,
  effect: Module['effect']
): Module => {
  return {
    id: `${type}_t${tier}`,
    type,
    tier,
    name,
    icon,
    description,
    price: calcModuleCost(basePrice, tier),
    effect,
  };
};

export const MODULES: Module[] = [
  createModule(
    'scanner',
    1,
    '基础扫描模块',
    '📡',
    '显示所有隐藏商品，解锁黑市交易',
    500,
    { revealHiddenGoods: true, scannerTier: 1 }
  ),
  createModule(
    'scanner',
    2,
    '高级扫描模块',
    '🛰️',
    '显示隐藏商品 + 价格预测区间，提前把握商机',
    1000,
    { revealHiddenGoods: true, scannerTier: 2, pricePrediction: true }
  ),
  createModule(
    'scanner',
    3,
    '量子扫描阵列',
    '🔭',
    '显示隐藏商品 + 价格预测 + 深度市场分析 + 精准趋势信号',
    2000,
    {
      revealHiddenGoods: true,
      scannerTier: 3,
      pricePrediction: true,
      trendAccuracyBonus: 50,
    }
  ),
  createModule(
    'armor',
    1,
    '轻型装甲模块',
    '🛡️',
    '护盾上限 +50，入门级防护增强',
    400,
    { shieldBonus: 50 }
  ),
  createModule(
    'armor',
    2,
    '中型装甲模块',
    '🔰',
    '护盾上限 +120，标准级防护增强',
    800,
    { shieldBonus: 120 }
  ),
  createModule(
    'armor',
    3,
    '重型装甲模块',
    '🏰',
    '护盾上限 +240，顶级防护系统',
    1600,
    { shieldBonus: 240 }
  ),
  createModule(
    'cargo_expander',
    1,
    '货舱扩展单元',
    '📦',
    '货舱容量 +30，基础扩容方案',
    350,
    { cargoBonus: 30 }
  ),
  createModule(
    'cargo_expander',
    2,
    '货舱增强模块',
    '🗃️',
    '货舱容量 +75，高效存储方案',
    700,
    { cargoBonus: 75 }
  ),
  createModule(
    'cargo_expander',
    3,
    '压缩货舱系统',
    '🚚',
    '货舱容量 +160，量子压缩存储',
    1400,
    { cargoBonus: 160 }
  ),
];

export const getModule = (id: string): Module | undefined => {
  return MODULES.find((m) => m.id === id);
};

export const getModulesByType = (type: ModuleType): Module[] => {
  return MODULES.filter((m) => m.type === type);
};

export const getTotalShieldBonus = (slotModuleIds: (string | null)[]): number => {
  return slotModuleIds.reduce((total, id) => {
    if (!id) return total;
    const module = getModule(id);
    return total + (module?.effect.shieldBonus ?? 0);
  }, 0);
};

export const getTotalCargoBonus = (slotModuleIds: (string | null)[]): number => {
  return slotModuleIds.reduce((total, id) => {
    if (!id) return total;
    const module = getModule(id);
    return total + (module?.effect.cargoBonus ?? 0);
  }, 0);
};

export const hasScannerModule = (slotModuleIds: (string | null)[]): boolean => {
  return slotModuleIds.some((id) => {
    if (!id) return false;
    const module = getModule(id);
    return module?.effect.revealHiddenGoods ?? false;
  });
};

export const getScannerTier = (slotModuleIds: (string | null)[]): ScannerTier => {
  let maxTier: ScannerTier = 0;
  for (const id of slotModuleIds) {
    if (!id) continue;
    const module = getModule(id);
    const tier = module?.effect.scannerTier ?? 0;
    if (tier > maxTier) maxTier = tier;
  }
  return maxTier;
};

export const hasPricePrediction = (slotModuleIds: (string | null)[]): boolean => {
  return slotModuleIds.some((id) => {
    if (!id) return false;
    const module = getModule(id);
    return module?.effect.pricePrediction ?? false;
  });
};

export const getTrendAccuracyBonus = (slotModuleIds: (string | null)[]): number => {
  return slotModuleIds.reduce((total, id) => {
    if (!id) return total;
    const module = getModule(id);
    return total + (module?.effect.trendAccuracyBonus ?? 0);
  }, 0);
};

export const getInstalledModules = (slotModuleIds: (string | null)[]): Module[] => {
  return slotModuleIds
    .filter((id): id is string => id !== null)
    .map((id) => getModule(id))
    .filter((m): m is Module => m !== undefined);
};

export const SLOT_COUNT = 3;
