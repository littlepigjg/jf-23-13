import React from 'react';
import { useGameStore } from '../store/useGameStore';
import {
  SHIELD_UPGRADES,
  CARGO_UPGRADES,
  WEAPON_UPGRADES,
  getShieldAtLevel,
  getCargoAtLevel,
  getDamageAtLevel,
} from '../data/upgrades';
import {
  MODULES,
  getModule,
  getTotalShieldBonus,
  getTotalCargoBonus,
  SLOT_COUNT,
} from '../data/modules';
import type { Module, ModuleType } from '../types/game';
import {
  previewUninstall,
  previewInstall,
  getCargoUsed as calcCargoUsed,
} from '../utils/slotUtils';

const UpgradePanel = () => {
  const {
    credits,
    ship,
    cargo,
    upgradeShield,
    upgradeCargo,
    upgradeWeapon,
    repairShield,
    buyModule,
    sellModule,
    installModule,
    uninstallModule,
  } = useGameStore();

  const [selectedSlot, setSelectedSlot] = React.useState<number | null>(null);
  const [activeTab, setActiveTab] = React.useState<'upgrades' | 'modules'>('upgrades');
  const [uninstallConfirmSlot, setUninstallConfirmSlot] = React.useState<number | null>(null);
  const [installConfirm, setInstallConfirm] = React.useState<{ moduleId: string; slotIndex: number } | null>(null);

  const shieldBase = getShieldAtLevel(ship.shieldLevel);
  const cargoBase = getCargoAtLevel(ship.cargoLevel);
  const shieldBonus = getTotalShieldBonus(ship.slots);
  const cargoBonus = getTotalCargoBonus(ship.slots);
  const cargoUsed = calcCargoUsed(cargo);

  const getUninstallPreview = (slotIndex: number) =>
    previewUninstall(slotIndex, ship.slots, ship.shieldLevel, ship.cargoLevel, cargo);

  const getInstallPreview = (moduleId: string, slotIndex: number) =>
    previewInstall(moduleId, slotIndex, ship.slots, ship.shieldLevel, ship.cargoLevel, cargo);

  const wouldOverloadOnUninstall = (slotIndex: number): boolean =>
    getUninstallPreview(slotIndex).willOverload;

  const getOverloadAmount = (slotIndex: number): number =>
    getUninstallPreview(slotIndex).overloadAmount;

  const shieldMissing = ship.maxShield - ship.currentShield;
  const repairCost = shieldMissing * 2;
  const showRepair = shieldMissing > 0;

  const shieldNext = ship.shieldLevel < SHIELD_UPGRADES.length
    ? SHIELD_UPGRADES[ship.shieldLevel]
    : null;
  const cargoNext = ship.cargoLevel < CARGO_UPGRADES.length
    ? CARGO_UPGRADES[ship.cargoLevel]
    : null;
  const weaponNext = ship.weaponLevel < WEAPON_UPGRADES.length
    ? WEAPON_UPGRADES[ship.weaponLevel]
    : null;

  const upgrades = [
    {
      icon: '🛡️',
      title: '护盾',
      level: ship.shieldLevel,
      currentValue: ship.maxShield,
      nextValue: shieldNext ? getShieldAtLevel(ship.shieldLevel + 1) + shieldBonus : null,
      nextCost: shieldNext?.cost ?? null,
      onUpgrade: upgradeShield,
      color: 'cyan',
      bonus: shieldBonus,
      base: shieldBase,
    },
    {
      icon: '📦',
      title: '货仓',
      level: ship.cargoLevel,
      currentValue: ship.cargoCapacity,
      nextValue: cargoNext ? getCargoAtLevel(ship.cargoLevel + 1) + cargoBonus : null,
      nextCost: cargoNext?.cost ?? null,
      onUpgrade: upgradeCargo,
      color: 'yellow',
      bonus: cargoBonus,
      base: cargoBase,
    },
    {
      icon: '⚔️',
      title: '武器',
      level: ship.weaponLevel,
      currentValue: ship.damage,
      nextValue: weaponNext ? getDamageAtLevel(ship.weaponLevel + 1) : null,
      nextCost: weaponNext?.cost ?? null,
      onUpgrade: upgradeWeapon,
      color: 'orange',
      bonus: 0,
      base: ship.damage,
    },
  ];

  const moduleTypes: { type: ModuleType; name: string; icon: string; color: string; desc: string }[] = [
    { type: 'scanner', name: '扫描模块', icon: '📡', color: 'purple', desc: '解锁隐藏商品与市场洞察' },
    { type: 'armor', name: '装甲模块', icon: '🛡️', color: 'cyan', desc: '提升护盾上限与生存能力' },
    { type: 'cargo_expander', name: '货舱扩展', icon: '📦', color: 'yellow', desc: '增加货舱容量运载更多货物' },
  ];

  const getTierStars = (tier: number) => '★'.repeat(tier) + '☆'.repeat(3 - tier);

  const getModuleColorClass = (type: ModuleType) => {
    switch (type) {
      case 'scanner':
        return {
          text: 'text-purple-400',
          textDim: 'text-purple-400/70',
          border: 'border-purple-500/40',
          borderHover: 'hover:border-purple-400',
          bg: 'bg-purple-500',
          bgSoft: 'bg-purple-500/10',
          glow: 'shadow-purple-500/30',
          btn: 'bg-purple-600 hover:bg-purple-500',
          ring: 'ring-purple-500/50',
        };
      case 'armor':
        return {
          text: 'text-neon-cyan',
          textDim: 'text-neon-cyan/70',
          border: 'border-neon-cyan/40',
          borderHover: 'hover:border-neon-cyan',
          bg: 'bg-neon-cyan',
          bgSoft: 'bg-neon-cyan/10',
          glow: 'shadow-neon-cyan/30',
          btn: 'btn-neon',
          ring: 'ring-neon-cyan/50',
        };
      case 'cargo_expander':
        return {
          text: 'text-neon-yellow',
          textDim: 'text-neon-yellow/70',
          border: 'border-neon-yellow/40',
          borderHover: 'hover:border-neon-yellow',
          bg: 'bg-neon-yellow',
          bgSoft: 'bg-neon-yellow/10',
          glow: 'shadow-neon-yellow/30',
          btn: 'btn-gold',
          ring: 'ring-neon-yellow/50',
        };
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'cyan':
        return {
          text: 'text-neon-cyan',
          border: 'border-neon-cyan/60',
          bg: 'bg-neon-cyan',
          glow: 'shadow-neon-cyan',
          btn: 'btn-neon',
        };
      case 'yellow':
        return {
          text: 'text-neon-yellow',
          border: 'border-neon-yellow/60',
          bg: 'bg-neon-yellow',
          glow: 'shadow-neon-yellow',
          btn: 'btn-gold',
        };
      case 'orange':
        return {
          text: 'text-neon-orange',
          border: 'border-neon-orange/60',
          bg: 'bg-neon-orange',
          glow: 'shadow-neon-orange',
          btn: 'btn-warn',
        };
      default:
        return {
          text: 'text-neon-cyan',
          border: 'border-neon-cyan/60',
          bg: 'bg-neon-cyan',
          glow: 'shadow-neon-cyan',
          btn: 'btn-neon',
        };
    }
  };

  const handleSlotClick = (slotIndex: number) => {
    if (ship.slots[slotIndex]) {
      if (wouldOverloadOnUninstall(slotIndex)) {
        setUninstallConfirmSlot(slotIndex);
      } else {
        uninstallModule(slotIndex);
      }
    } else if (selectedSlot === slotIndex) {
      setSelectedSlot(null);
    } else {
      setSelectedSlot(slotIndex);
    }
  };

  const confirmUninstall = () => {
    if (uninstallConfirmSlot !== null) {
      uninstallModule(uninstallConfirmSlot);
      setUninstallConfirmSlot(null);
    }
  };

  const cancelUninstall = () => {
    setUninstallConfirmSlot(null);
  };

  const handleInstallToSlot = (moduleId: string) => {
    if (selectedSlot === null) return;
    const preview = getInstallPreview(moduleId, selectedSlot);
    if (preview.willOverload) {
      setInstallConfirm({ moduleId, slotIndex: selectedSlot });
    } else {
      installModule(moduleId, selectedSlot);
      setSelectedSlot(null);
    }
  };

  const confirmInstall = () => {
    if (installConfirm !== null) {
      installModule(installConfirm.moduleId, installConfirm.slotIndex);
      setInstallConfirm(null);
      setSelectedSlot(null);
    }
  };

  const cancelInstall = () => {
    setInstallConfirm(null);
  };

  const renderUpgradeCard = (upgrade: typeof upgrades[0]) => {
    const c = getColorClasses(upgrade.color);
    const progress = (upgrade.level / 10) * 100;
    const isMax = upgrade.level >= 10;
    const canAfford = upgrade.nextCost !== null && credits >= upgrade.nextCost;

    return (
      <div className="panel corner-deco p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{upgrade.icon}</span>
            <h3 className={`font-orbitron text-xl font-bold ${c.text} text-glow-${upgrade.color}`}>
              {upgrade.title}
            </h3>
          </div>
          <span className={`chip ${c.text} ${c.border}`}>
            Lv.{upgrade.level}/10
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-400">
            <span>等级进度</span>
            <span>{upgrade.level}/10</span>
          </div>
          <div className="h-3 rounded-full bg-space-800 overflow-hidden border border-white/5">
            <div
              className={`h-full ${c.bg} transition-all duration-500 ${c.glow}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 py-2">
          <div className="rounded-md bg-space-800/60 p-3 border border-white/5">
            <div className="text-xs text-slate-400 mb-1">当前值</div>
            <div className={`font-orbitron text-lg font-bold ${c.text}`}>
              {upgrade.currentValue}
              {upgrade.bonus > 0 && (
                <span className="text-sm text-emerald-400 ml-1">+{upgrade.bonus}</span>
              )}
            </div>
            {upgrade.bonus > 0 && (
              <div className="text-xs text-emerald-400/70 mt-0.5">
                基础 {upgrade.base} · 模块加成 +{upgrade.bonus}
              </div>
            )}
          </div>
          <div className="rounded-md bg-space-800/60 p-3 border border-white/5">
            <div className="text-xs text-slate-400 mb-1">下一级</div>
            <div className={`font-orbitron text-lg font-bold ${isMax ? 'text-slate-500' : c.text}`}>
              {upgrade.nextValue ?? '—'}
            </div>
          </div>
        </div>

        <div className="divider-glow" />

        <button
          onClick={upgrade.onUpgrade}
          disabled={isMax || !canAfford}
          className={`${c.btn} w-full`}
        >
          {isMax ? (
            <span>已满级</span>
          ) : (
            <>
              <span>升级</span>
              <span className="text-sm opacity-80">💰 {upgrade.nextCost}</span>
            </>
          )}
        </button>
      </div>
    );
  };

  const renderModuleCard = (module: Module, inSlot: boolean = false, slotIndex?: number) => {
    const c = getModuleColorClass(module.type);
    const canAfford = credits >= module.price;
    const owned = ship.inventory.includes(module.id) || ship.slots.includes(module.id);
    const sellPrice = Math.floor(module.price * 0.7);
    const tierStars = getTierStars(module.tier);

    const installPreview = selectedSlot !== null
      ? getInstallPreview(module.id, selectedSlot)
      : null;
    const willInstallOverload = installPreview?.willOverload ?? false;
    const installOverloadAmount = installPreview?.overloadAmount ?? 0;

    return (
      <div
        className={`rounded-xl border p-4 transition-all ${
          selectedSlot === slotIndex
            ? 'border-emerald-400 bg-emerald-500/10 shadow-lg shadow-emerald-500/20'
            : `${c.border} bg-space-800/40 ${c.borderHover} hover:shadow-lg ${c.glow}`
        }`}
      >
        <div className="flex items-start gap-3 mb-2.5">
          <span className="text-2xl">{module.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <div className={`font-bold ${c.text}`}>{module.name}</div>
            </div>
            <div className={`text-[11px] font-bold tracking-wider ${c.textDim} mb-1`}>
              {tierStars} · T{module.tier}
            </div>
            <div className="text-xs text-slate-400 leading-snug">{module.description}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {module.effect.shieldBonus && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/20">
              🛡️ 护盾 +{module.effect.shieldBonus}
            </span>
          )}
          {module.effect.cargoBonus && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/20">
              📦 货舱 +{module.effect.cargoBonus}
            </span>
          )}
          {module.effect.revealHiddenGoods && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/20">
              🔍 黑市可见
            </span>
          )}
          {module.effect.pricePrediction && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/20">
              📊 价格预测
            </span>
          )}
          {module.effect.trendAccuracyBonus && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/20">
              🎯 精度 +{module.effect.trendAccuracyBonus}%
            </span>
          )}
        </div>

        {inSlot && slotIndex !== undefined ? (
          <button
            onClick={() => handleSlotClick(slotIndex)}
            className={`w-full py-2 rounded-md text-white text-sm font-semibold transition shadow-md ${
              wouldOverloadOnUninstall(slotIndex)
                ? 'bg-rose-700 hover:bg-rose-600 shadow-rose-500/30'
                : 'bg-rose-600 hover:bg-rose-500 shadow-rose-500/20'
            }`}
          >
            {wouldOverloadOnUninstall(slotIndex)
              ? `⚠ 拆卸 (丢 ${getOverloadAmount(slotIndex)} 件)`
              : '🔧 拆卸模块'}
          </button>
        ) : owned ? (
          <div className="flex gap-2">
            {selectedSlot !== null && (
              <button
                onClick={() => handleInstallToSlot(module.id)}
                className={`flex-1 py-2 rounded-md text-white text-sm font-semibold transition shadow-md ${
                  willInstallOverload
                    ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-500/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20'
                }`}
              >
                {willInstallOverload
                  ? `⚠ 安装 (丢 ${installOverloadAmount} 件)`
                  : `⚡ 安装到插槽 ${selectedSlot + 1}`}
              </button>
            )}
            <button
              onClick={() => sellModule(module.id)}
              className="flex-1 py-2 rounded-md bg-slate-700 hover:bg-slate-600 text-white text-sm font-semibold transition"
            >
              💰 出售 {sellPrice}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-400">回收价: 💰{sellPrice}</div>
            <button
              onClick={() => buyModule(module.id)}
              disabled={!canAfford}
              className={`px-4 py-2 rounded-md text-white text-sm font-semibold transition ${
                canAfford ? c.btn : 'bg-slate-700 opacity-50 cursor-not-allowed'
              }`}
            >
              购买 💰{module.price}
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderSlot = (slotIndex: number) => {
    const moduleId = ship.slots[slotIndex];
    const module = moduleId ? getModule(moduleId) : null;
    const isSelected = selectedSlot === slotIndex;
    const moduleColor = module ? getModuleColorClass(module.type) : null;
    const willOverload = module ? wouldOverloadOnUninstall(slotIndex) : false;

    return (
      <div
        className={`relative rounded-xl border-2 p-4 min-h-[140px] flex flex-col items-center justify-center transition-all cursor-pointer group ${
          isSelected
            ? 'border-emerald-400 bg-emerald-500/10 shadow-lg shadow-emerald-500/30 scale-[1.02]'
            : module
            ? `${willOverload ? 'border-rose-500/60' : moduleColor?.border} bg-space-800/60 hover:shadow-lg ${willOverload ? 'shadow-rose-500/20' : moduleColor?.glow}`
            : 'border-slate-600/40 bg-space-900/30 hover:border-slate-500 hover:bg-space-800/40'
        }`}
        onClick={() => handleSlotClick(slotIndex)}
      >
        <div className="absolute top-2 left-2.5">
          <span className="text-[10px] font-mono font-bold text-slate-500 tracking-wider">
            SLOT-{slotIndex + 1}
          </span>
        </div>

        {willOverload && (
          <div className="absolute top-2 right-2">
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold flex items-center gap-0.5">
              ⚠ 超载
            </span>
          </div>
        )}

        {module ? (
          <div className="text-center mt-2">
            <span className="text-3xl block mb-1.5">{module.icon}</span>
            <div className={`font-bold text-sm ${moduleColor?.text}`}>
              {module.name}
            </div>
            <div className={`text-[11px] font-bold mt-0.5 ${moduleColor?.textDim}`}>
              {getTierStars(module.tier)} · T{module.tier}
            </div>
            <div className={`text-xs mt-2 transition-opacity ${willOverload ? 'text-rose-400 opacity-100' : 'text-slate-400 opacity-0 group-hover:opacity-100'}`}>
              {willOverload ? `拆卸将丢失 ${getOverloadAmount(slotIndex)} 件货物` : '点击拆卸'}
            </div>
          </div>
        ) : (
          <div className="text-center mt-2">
            <span className="text-3xl text-slate-600 block mb-1.5">🔌</span>
            <div className="text-slate-500 font-medium">
              {isSelected ? '✓ 插槽已选中' : '通用插槽'}
            </div>
            <div className="text-xs text-slate-600 mt-1.5 max-w-[160px]">
              {isSelected ? '选择下方库存模块安装到此插槽' : '点击激活此插槽'}
            </div>
          </div>
        )}
      </div>
    );
  };

  const installedModulesUsed = ship.slots.filter(s => s !== null).length;
  const totalModuleBonus = {
    shield: shieldBonus,
    cargo: cargoBonus,
    scanner: ship.slots.some(s => {
      if (!s) return false;
      const m = getModule(s);
      return m?.effect.revealHiddenGoods ?? false;
    }),
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="title-section">🚀 飞船升级</h2>
        <span className="chip text-neon-yellow border-neon-yellow/40 font-orbitron">
          💰 {credits.toLocaleString()} 金币
        </span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('upgrades')}
          className={`px-6 py-2 rounded-lg font-semibold transition ${
            activeTab === 'upgrades'
              ? 'bg-neon-cyan text-space-900 shadow-neon-cyan'
              : 'bg-space-800 text-slate-400 hover:text-white border border-slate-700'
          }`}
        >
          ⚙️ 基础升级
        </button>
        <button
          onClick={() => setActiveTab('modules')}
          className={`px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
            activeTab === 'modules'
              ? 'bg-neon-cyan text-space-900 shadow-neon-cyan'
              : 'bg-space-800 text-slate-400 hover:text-white border border-slate-700'
          }`}
        >
          🔌 模块插槽
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/20 font-bold">
            {installedModulesUsed}/{SLOT_COUNT}
          </span>
        </button>
      </div>

      {showRepair && (
        <div className="panel-warn p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔧</span>
            <div>
              <div className="font-orbitron font-semibold text-neon-orange text-glow-orange">
                护盾受损
              </div>
              <div className="text-sm text-slate-400">
                当前护盾 {ship.currentShield} / {ship.maxShield}（缺失 {shieldMissing} 点）
              </div>
            </div>
          </div>
          <button
            onClick={repairShield}
            disabled={credits < repairCost}
            className="btn-warn"
          >
            <span>修复护盾</span>
            <span className="text-sm opacity-80">💰 {repairCost}</span>
          </button>
        </div>
      )}

      {activeTab === 'upgrades' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {upgrades.map((u) => (
            <div key={u.title}>{renderUpgradeCard(u)}</div>
          ))}
        </div>
      )}

      {activeTab === 'modules' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <span>🔌</span> 通用插槽
              <span className="text-sm font-normal text-slate-400">
                ({installedModulesUsed}/{SLOT_COUNT} 已使用)
              </span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {Array.from({ length: SLOT_COUNT }, (_, i) => (
                <div key={i}>{renderSlot(i)}</div>
              ))}
            </div>

            {(totalModuleBonus.shield > 0 || totalModuleBonus.cargo > 0 || totalModuleBonus.scanner) && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <div className="text-sm font-bold text-emerald-400 mb-2.5 flex items-center gap-1.5">
                  <span>📊</span> 模块加成汇总
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                  {totalModuleBonus.shield > 0 && (
                    <span className="text-cyan-300">🛡️ 护盾上限 +{totalModuleBonus.shield}</span>
                  )}
                  {totalModuleBonus.cargo > 0 && (
                    <span className="text-yellow-300">📦 货舱容量 +{totalModuleBonus.cargo}</span>
                  )}
                  {totalModuleBonus.scanner && (
                    <span className="text-purple-300">🔍 黑市扫描已激活</span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="divider-glow" />

          {ship.inventory.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <span>📦</span> 模块库存
                <span className="text-sm font-normal text-slate-400">
                  ({ship.inventory.length} 件)
                </span>
                {selectedSlot !== null && (
                  <span className="text-xs font-bold text-emerald-400 ml-2 animate-pulse">
                    → 选择模块安装到插槽 {selectedSlot + 1}
                  </span>
                )}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ship.inventory.map((id) => {
                  const m = getModule(id);
                  if (!m) return null;
                  return <div key={id}>{renderModuleCard(m, false)}</div>;
                })}
              </div>
            </div>
          )}

          <div className="divider-glow" />

          <div>
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <span>🏪</span> 模块商店
              <span className="text-xs text-slate-500 font-normal">
                · 回收价 = 购买价 × 70%
              </span>
            </h3>
            {moduleTypes.map((mt) => (
              <div key={mt.type} className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <h4 className={`text-sm font-bold flex items-center gap-1.5 ${getModuleColorClass(mt.type).text}`}>
                    <span>{mt.icon}</span> {mt.name}
                  </h4>
                  <span className="text-xs text-slate-500">— {mt.desc}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {MODULES.filter((m) => m.type === mt.type).map((m) => (
                    <div key={m.id}>{renderModuleCard(m)}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-700/50 bg-space-800/40 p-4">
            <div className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-1.5">
              <span>💡</span> 模块系统说明
            </div>
            <ul className="text-xs text-slate-400 space-y-1.5 leading-relaxed">
              <li>• 飞船共有 <span className="text-white font-semibold">3 个通用插槽</span>，可自由安装任意类型模块</li>
              <li>• 每种模块有 <span className="text-white font-semibold">3 个等级</span>（T1~T3），更高等级提供更强效果</li>
              <li>• 拆卸模块不损耗，可随时更换；出售模块可回收 <span className="text-yellow-400">70%</span> 购买价</li>
              <li>• <span className="text-rose-400">注意</span>：拆卸货舱模块时若货物超载，超出部分将被丢弃</li>
              <li>• 推荐组合：<span className="text-purple-400">扫描</span> + <span className="text-cyan-400">装甲</span> + <span className="text-yellow-400">货舱</span> = 均衡型配置</li>
            </ul>
          </div>
        </div>
      )}

      {uninstallConfirmSlot !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border-2 border-rose-500/50 bg-space-900 p-6 shadow-2xl shadow-rose-500/20">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-4xl">⚠️</span>
              <div>
                <h3 className="text-xl font-bold text-rose-400">确认拆卸模块</h3>
                <p className="text-sm text-slate-400">SLOT-{uninstallConfirmSlot + 1}</p>
              </div>
            </div>
            <div className="mb-5 rounded-lg bg-rose-500/10 border border-rose-500/30 p-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                拆卸 <span className="font-bold text-rose-300">{getModule(ship.slots[uninstallConfirmSlot]!)?.name}</span> 后，
                货舱容量将减少 <span className="font-bold text-yellow-300">{getModule(ship.slots[uninstallConfirmSlot]!)?.effect.cargoBonus}</span>。
              </p>
              <p className="mt-2 text-sm text-rose-300 font-semibold">
                你将丢失 <span className="text-lg">{getOverloadAmount(uninstallConfirmSlot)}</span> 件货物！
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={cancelUninstall}
                className="flex-1 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold transition"
              >
                取消
              </button>
              <button
                onClick={confirmUninstall}
                className="flex-1 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold transition shadow-lg shadow-rose-500/30"
              >
                确认拆卸
              </button>
            </div>
          </div>
        </div>
      )}

      {installConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border-2 border-rose-500/50 bg-space-900 p-6 shadow-2xl shadow-rose-500/20">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-4xl">⚠️</span>
              <div>
                <h3 className="text-xl font-bold text-rose-400">确认安装模块</h3>
                <p className="text-sm text-slate-400">
                  {(() => {
                    const preview = getInstallPreview(installConfirm.moduleId, installConfirm.slotIndex);
                    return preview.replacesExisting
                      ? `替换 SLOT-${installConfirm.slotIndex + 1} 中的已有模块`
                      : `安装到 SLOT-${installConfirm.slotIndex + 1}`;
                  })()}
                </p>
              </div>
            </div>
            <div className="mb-5 rounded-lg bg-rose-500/10 border border-rose-500/30 p-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                安装 <span className="font-bold text-emerald-300">{getModule(installConfirm.moduleId)?.name}</span> 后，
                货舱容量将变为{' '}
                <span className="font-bold text-yellow-300">
                  {getInstallPreview(installConfirm.moduleId, installConfirm.slotIndex).newCargoCapacity}
                </span>
                。
              </p>
              <p className="mt-2 text-sm text-rose-300 font-semibold">
                你将丢失 <span className="text-lg">{getInstallPreview(installConfirm.moduleId, installConfirm.slotIndex).overloadAmount}</span> 件货物！
              </p>
              {getInstallPreview(installConfirm.moduleId, installConfirm.slotIndex).replacesExisting && getInstallPreview(installConfirm.moduleId, installConfirm.slotIndex).replacedModuleId && (
                <p className="mt-2 text-xs text-slate-400">
                  原模块 <span className="text-cyan-300">{getModule(getInstallPreview(installConfirm.moduleId, installConfirm.slotIndex).replacedModuleId!)?.name}</span> 会退还到库存。
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={cancelInstall}
                className="flex-1 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold transition"
              >
                取消
              </button>
              <button
                onClick={confirmInstall}
                className="flex-1 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold transition shadow-lg shadow-rose-500/30"
              >
                确认安装
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpgradePanel;
