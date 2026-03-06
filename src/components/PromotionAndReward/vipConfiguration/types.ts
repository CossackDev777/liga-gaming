export interface VIPBenefits {
    upgradeBonus: number;
    birthdayBonus: number;
    dailyWithdrawAmount: number;
    dailyWithdrawLimit: number;
}

export interface DailyCashRebate {
    sportsbook: number;
    liveCasino: number;
    slots: number;
    esports: number;
    fishing: number;
    arcade: number;
    cockflight: number;
    lottery: number;
    horseRacing: number;
    poker: number;
}

export interface DailyCashBack {
    sportsbook: number;
    liveCasino: number;
    slots: number;
    esports: number;
    fishing: number;
    arcade: number;
    cockflight: number;
    lottery: number;
    horseRacing: number;
    poker: number;
}

export interface LevelUpRequirements {
    monthlyAccumulatedDeposit: number;
}

export interface MonthlyTierRetention {
    previousMonthTurnover: number;
    monthlyRenewalAmount: number;
    monthlyDepositRequired: number;
}

export interface VIPConfigurationFormData {
    autoApproval: boolean;
    benefits: VIPBenefits;
    dailyCashRebate: DailyCashRebate;
    dailyCashBack: DailyCashBack;
    levelUpRequirements: LevelUpRequirements;
    monthlyTierRetention: MonthlyTierRetention;
}

export interface VIPConfigurationData {
    [vipLevel: string]: {
        [currency: string]: VIPConfigurationFormData;
    };
}
