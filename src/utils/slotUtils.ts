import type { CargoItem } from '../types/game';
import { getModule, getTotalShieldBonus, getTotalCargoBonus, SLOT_COUNT } from '../data/modules';
import { getShieldAtLevel, getCargoAtLevel } from '../data/upgrades';

export interface CapacityResult {
  maxShield: number;
  cargoCapacity: number;
}

export interface UninstallPreview {
  willOverload: boolean;
  overloadAmount: number;
  newCargoCapacity: number;
  removedCargoBonus: number;
}

export interface InstallPreview {
  willOverload: boolean;
  overloadAmount: number;
  newCargoCapacity: number;
  replacesExisting: boolean;
  replacedModuleId: string | null;
}

export const computeCapacityFromSlots = (
  slots: (string | null)[],
  shieldLevel: number,
  cargoLevel: number
): CapacityResult => {
  const baseShield = getShieldAtLevel(shieldLevel);
  const baseCargo = getCargoAtLevel(cargoLevel);
  const shieldBonus = getTotalShieldBonus(slots);
  const cargoBonus = getTotalCargoBonus(slots);
  return {
    maxShield: baseShield + shieldBonus,
    cargoCapacity: baseCargo + cargoBonus,
  };
};

export const getCargoUsed = (cargo: CargoItem[]): number => {
  return cargo.reduce((sum, c) => sum + c.quantity, 0);
};

export const previewUninstall = (
  slotIndex: number,
  slots: (string | null)[],
  shieldLevel: number,
  cargoLevel: number,
  currentCargo: CargoItem[]
): UninstallPreview => {
  if (slotIndex < 0 || slotIndex >= SLOT_COUNT) {
    return { willOverload: false, overloadAmount: 0, newCargoCapacity: 0, removedCargoBonus: 0 };
  }

  const moduleId = slots[slotIndex];
  if (!moduleId) {
    const cap = computeCapacityFromSlots(slots, shieldLevel, cargoLevel);
    return { willOverload: false, overloadAmount: 0, newCargoCapacity: cap.cargoCapacity, removedCargoBonus: 0 };
  }

  const module = getModule(moduleId);
  const removedCargoBonus = module?.effect.cargoBonus ?? 0;

  const newSlots = [...slots];
  newSlots[slotIndex] = null;

  const newCap = computeCapacityFromSlots(newSlots, shieldLevel, cargoLevel);
  const cargoUsed = getCargoUsed(currentCargo);
  const overloadAmount = Math.max(0, cargoUsed - newCap.cargoCapacity);

  return {
    willOverload: overloadAmount > 0,
    overloadAmount,
    newCargoCapacity: newCap.cargoCapacity,
    removedCargoBonus,
  };
};

export const previewInstall = (
  moduleId: string,
  slotIndex: number,
  slots: (string | null)[],
  shieldLevel: number,
  cargoLevel: number,
  currentCargo: CargoItem[]
): InstallPreview => {
  if (slotIndex < 0 || slotIndex >= SLOT_COUNT) {
    return {
      willOverload: false,
      overloadAmount: 0,
      newCargoCapacity: 0,
      replacesExisting: false,
      replacedModuleId: null,
    };
  }

  const newSlots = [...slots];
  const replacedModuleId = newSlots[slotIndex] ?? null;
  newSlots[slotIndex] = moduleId;

  const newCap = computeCapacityFromSlots(newSlots, shieldLevel, cargoLevel);
  const cargoUsed = getCargoUsed(currentCargo);
  const overloadAmount = Math.max(0, cargoUsed - newCap.cargoCapacity);

  return {
    willOverload: overloadAmount > 0,
    overloadAmount,
    newCargoCapacity: newCap.cargoCapacity,
    replacesExisting: replacedModuleId !== null,
    replacedModuleId,
  };
};

export const applyOverloadToCargo = (
  cargo: CargoItem[],
  targetCapacity: number
): { newCargo: CargoItem[]; lostItems: CargoItem[]; totalLost: number } => {
  const cargoUsed = getCargoUsed(cargo);
  if (cargoUsed <= targetCapacity) {
    return { newCargo: [...cargo], lostItems: [], totalLost: 0 };
  }

  let over = cargoUsed - targetCapacity;
  const totalLost = over;
  const newCargo: CargoItem[] = [];
  const lostItems: CargoItem[] = [];

  for (let i = cargo.length - 1; i >= 0; i--) {
    const item = cargo[i];
    if (over <= 0) {
      newCargo.unshift({ ...item });
      continue;
    }
    const remove = Math.min(over, item.quantity);
    const remaining = item.quantity - remove;
    if (remove > 0) {
      lostItems.unshift({ ...item, quantity: remove });
    }
    if (remaining > 0) {
      newCargo.unshift({ ...item, quantity: remaining });
    }
    over -= remove;
  }

  return { newCargo, lostItems, totalLost };
};

export const computePostInstallState = (
  moduleId: string,
  slotIndex: number,
  slots: (string | null)[],
  inventory: string[],
  shieldLevel: number,
  cargoLevel: number,
  currentCargo: CargoItem[],
  currentShield: number
) => {
  const newSlots = [...slots];
  const newInventory = [...inventory];

  if (newSlots[slotIndex]) {
    newInventory.push(newSlots[slotIndex]!);
  }

  const invIdx = newInventory.indexOf(moduleId);
  if (invIdx !== -1) {
    newInventory.splice(invIdx, 1);
  }

  newSlots[slotIndex] = moduleId;

  const cap = computeCapacityFromSlots(newSlots, shieldLevel, cargoLevel);
  const { newCargo, totalLost } = applyOverloadToCargo(currentCargo, cap.cargoCapacity);

  return {
    slots: newSlots,
    inventory: newInventory,
    maxShield: cap.maxShield,
    cargoCapacity: cap.cargoCapacity,
    currentShield: Math.min(currentShield, cap.maxShield),
    cargo: newCargo,
    cargoLost: totalLost,
  };
};

export const computePostUninstallState = (
  slotIndex: number,
  slots: (string | null)[],
  inventory: string[],
  shieldLevel: number,
  cargoLevel: number,
  currentCargo: CargoItem[],
  currentShield: number
) => {
  const moduleId = slots[slotIndex];
  if (!moduleId) {
    return null;
  }

  const newSlots = [...slots];
  newSlots[slotIndex] = null;

  const newInventory = [...inventory, moduleId];

  const cap = computeCapacityFromSlots(newSlots, shieldLevel, cargoLevel);
  const { newCargo, totalLost } = applyOverloadToCargo(currentCargo, cap.cargoCapacity);

  return {
    slots: newSlots,
    inventory: newInventory,
    maxShield: cap.maxShield,
    cargoCapacity: cap.cargoCapacity,
    currentShield: Math.min(currentShield, cap.maxShield),
    cargo: newCargo,
    cargoLost: totalLost,
  };
};
