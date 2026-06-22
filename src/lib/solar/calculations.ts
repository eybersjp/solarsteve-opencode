import { DEFAULT_SUN_HOURS, DEFAULT_SYSTEM_EFFICIENCY, SOUTH_AFRICAN_TARIFF } from "@/lib/constants";

export function calculateTotalPvKwp(numPanels: number, panelWattage: number): number {
  if (numPanels <= 0 || panelWattage <= 0) return 0;
  return (numPanels * panelWattage) / 1000;
}

export function calculateTotalBatteryKwh(numBatteries: number, batteryCapacityKwh: number): number {
  if (numBatteries <= 0 || batteryCapacityKwh <= 0) return 0;
  return numBatteries * batteryCapacityKwh;
}

export function calculateMonthlyProductionKwh(
  totalPvKwp: number,
  peakSunHours: number = DEFAULT_SUN_HOURS,
  systemEfficiency: number = DEFAULT_SYSTEM_EFFICIENCY
): number {
  if (totalPvKwp <= 0) return 0;
  return totalPvKwp * peakSunHours * 30 * systemEfficiency;
}

export function calculateMonthlySavingsZar(
  monthlyProductionKwh: number,
  tariffPerKwh: number = SOUTH_AFRICAN_TARIFF
): number {
  if (monthlyProductionKwh <= 0 || tariffPerKwh <= 0) return 0;
  return monthlyProductionKwh * tariffPerKwh;
}

export interface DesignSummaryInput {
  numPanels: number;
  panelWattage: number;
  numBatteries: number;
  batteryCapacityKwh: number;
}

export interface DesignSummary {
  totalPvKwp: number;
  totalBatteryKwh: number;
  estMonthlyProduction: number;
  estMonthlySavings: number;
}

export function calculateDesignSummary(input: DesignSummaryInput): DesignSummary {
  const totalPvKwp = calculateTotalPvKwp(input.numPanels, input.panelWattage);
  const totalBatteryKwh = calculateTotalBatteryKwh(input.numBatteries, input.batteryCapacityKwh);
  const estMonthlyProduction = calculateMonthlyProductionKwh(totalPvKwp);
  const estMonthlySavings = calculateMonthlySavingsZar(estMonthlyProduction);

  return {
    totalPvKwp: Math.round(totalPvKwp * 100) / 100,
    totalBatteryKwh: Math.round(totalBatteryKwh * 100) / 100,
    estMonthlyProduction: Math.round(estMonthlyProduction),
    estMonthlySavings: Math.round(estMonthlySavings * 100) / 100,
  };
}
