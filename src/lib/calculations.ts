import { DEFAULT_SUN_HOURS, DEFAULT_SYSTEM_EFFICIENCY } from "./constants";

export function calculatePVSize(numPanels: number, panelWattage: number): number {
  return (numPanels * panelWattage) / 1000;
}

export function calculateBatteryCapacity(
  numBatteries: number,
  batteryKwh: number
): number {
  return numBatteries * batteryKwh;
}

export function calculateMonthlyProduction(
  pvSizeKwp: number,
  peakSunHours: number = DEFAULT_SUN_HOURS,
  systemEfficiency: number = DEFAULT_SYSTEM_EFFICIENCY
): number {
  return pvSizeKwp * peakSunHours * 30 * systemEfficiency;
}

export function calculateMonthlySavings(
  usableSolarKwh: number,
  tariffPerKwh: number
): number {
  return usableSolarKwh * tariffPerKwh;
}

export function calculatePaybackPeriod(
  totalSystemPrice: number,
  annualSavings: number
): number {
  if (annualSavings <= 0) return 0;
  return totalSystemPrice / annualSavings;
}

export function calculateROI(
  annualSavings: number,
  totalSystemPrice: number,
  years: number = 25
): number {
  if (totalSystemPrice <= 0) return 0;
  return ((annualSavings * years - totalSystemPrice) / totalSystemPrice) * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("en-ZA").format(num);
}

export function generateQuoteNumber(companyPrefix: string = "SOL"): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `${companyPrefix}-${year}${month}-${random}`;
}

export function generateProjectNumber(companyPrefix: string = "SOL"): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `PRJ-${companyPrefix}-${year}${month}-${random}`;
}

export function generateTicketNumber(companyPrefix: string = "SOL"): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `TKT-${companyPrefix}-${year}${month}-${random}`;
}
