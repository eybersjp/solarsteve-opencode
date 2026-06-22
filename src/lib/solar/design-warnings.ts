export interface DesignWarningInput {
  systemType: string;
  numPanels?: number | null;
  panelWattage?: number | null;
  inverterSizeKw?: number | null;
  numBatteries?: number | null;
  batteryCapacityKwh?: number | null;
  estMonthlyProduction?: number | null;
  avgMonthlyUsageKwh?: number | null;
  siteSurveyId?: string | null;
}

export interface DesignWarning {
  message: string;
  severity: "warning" | "error";
}

const WARNINGS = {
  MISSING_PANEL: "No panels selected for solar generation system.",
  PANEL_WATTAGE_ZERO: "Panel wattage is zero.",
  PV_SIZE_ZERO: "PV size is zero — system will not generate power.",
  MISSING_INVERTER: "Inverter not specified.",
  INVERTER_SIZE_ZERO: "Inverter size is zero.",
  MISSING_BATTERY_BACKUP: "No batteries selected for backup/hybrid/off-grid system.",
  BATTERY_SIZE_ZERO_BACKUP: "Battery capacity is zero but backup is required.",
  LOW_PRODUCTION: (usage: number, production: number) =>
    `Estimated monthly production (${Math.round(production).toLocaleString()} kWh) is much lower than current monthly consumption (${Math.round(usage).toLocaleString()} kWh).`,
  NO_SITE_SURVEY: "No site survey linked to this design.",
  INVERTER_UNDERSIZED: "Inverter size appears undersized for the PV array.",
};

function hasBackupRequirement(systemType: string): boolean {
  return ["backup", "hybrid", "off_grid"].includes(systemType);
}

function isSolarSystem(systemType: string): boolean {
  return ["hybrid", "grid_tied", "off_grid"].includes(systemType);
}

export function getDesignWarnings(input: DesignWarningInput): DesignWarning[] {
  const warnings: DesignWarning[] = [];
  const hasSolar = isSolarSystem(input.systemType);
  const needsBackup = hasBackupRequirement(input.systemType);

  if (!input.siteSurveyId) {
    warnings.push({
      message: WARNINGS.NO_SITE_SURVEY,
      severity: "warning",
    });
  }

  if (needsBackup && (!input.numBatteries || input.numBatteries <= 0)) {
    warnings.push({
      message: WARNINGS.MISSING_BATTERY_BACKUP,
      severity: "warning",
    });
  }

  if (needsBackup && input.numBatteries && input.numBatteries > 0 && (!input.batteryCapacityKwh || input.batteryCapacityKwh <= 0)) {
    warnings.push({
      message: WARNINGS.BATTERY_SIZE_ZERO_BACKUP,
      severity: "error",
    });
  }

  if (hasSolar || input.systemType === "backup") {
    if (!input.numPanels || input.numPanels <= 0) {
      warnings.push({
        message: WARNINGS.MISSING_PANEL,
        severity: "warning",
      });
    }

    if (!input.panelWattage || input.panelWattage <= 0) {
      warnings.push({
        message: WARNINGS.PANEL_WATTAGE_ZERO,
        severity: "warning",
      });
    }

    if ((!input.numPanels || input.numPanels <= 0) && (!input.panelWattage || input.panelWattage <= 0)) {
      warnings.push({
        message: WARNINGS.PV_SIZE_ZERO,
        severity: "error",
      });
    }
  }

  if (!input.inverterSizeKw || input.inverterSizeKw <= 0) {
    warnings.push({
      message: WARNINGS.INVERTER_SIZE_ZERO,
      severity: "warning",
    });
  }

  if (input.avgMonthlyUsageKwh && input.avgMonthlyUsageKwh > 0 && input.estMonthlyProduction && input.estMonthlyProduction > 0) {
    if (input.estMonthlyProduction < input.avgMonthlyUsageKwh * 0.5) {
      warnings.push({
        message: WARNINGS.LOW_PRODUCTION(input.avgMonthlyUsageKwh, input.estMonthlyProduction),
        severity: "warning",
      });
    }
  }

  return warnings;
}
