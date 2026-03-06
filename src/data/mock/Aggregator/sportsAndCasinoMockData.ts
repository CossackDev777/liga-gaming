export const bettingPackages = [
    { value: 'none', label: 'None' },
    { value: 'package_a', label: 'Package A (Min/Max Bet: 1/600)' },
    { value: 'package_b', label: 'Package B (Min/Max Bet: 10/1,200)' },
    { value: 'package_c', label: 'Package C (Min/Max Bet: 10/10,000)' },
];

export const currencies = [
    { code: 'PHP', name: 'Philippine Peso' },
    { code: 'USD', name: 'US Dollar' },
    { code: 'EUR', name: 'Euro' },
    { code: 'THB', name: 'Thai Baht' },
    { code: 'VND', name: 'Vietnamese Dong' },
    { code: 'MYR', name: 'Malaysian Ringgit' },
    { code: 'IDR', name: 'Indonesian Rupiah' },
    { code: 'CNY', name: 'Chinese Yuan' },
];

export const liveCasinoProviders = [
    { id: 'evo', name: 'Evolution Gaming', logo: null },
    { id: 'pragmatic_live', name: 'Pragmatic Play Live', logo: null },
    { id: 'ezugi', name: 'Ezugi', logo: null },
    { id: 'sa_gaming', name: 'SA Gaming', logo: null },
    { id: 'ag_gaming', name: 'Asia Gaming', logo: null },
    { id: 'sexy_baccarat', name: 'Sexy Baccarat', logo: null },
    { id: 'dream_gaming', name: 'Dream Gaming', logo: null },
    { id: 'wm_casino', name: 'WM Casino', logo: null },
    { id: 'allbet', name: 'Allbet', logo: null },
    { id: 'big_gaming', name: 'Big Gaming', logo: null },
    { id: 'gameplay', name: 'GamePlay', logo: null },
    { id: 'hogaming', name: 'Ho Gaming', logo: null },
];

export const sportsProviders = [
    { id: 'sbobet', name: 'SBOBET', logo: null },
    { id: 'cmd368', name: 'CMD368', logo: null },
    { id: 'ibc', name: 'IBC/MAXBET', logo: null },
    { id: 'ugsport', name: 'UG Sport', logo: null },
    { id: 'bti', name: 'BTI Sports', logo: null },
    { id: 'betradar', name: 'Betradar', logo: null },
];

export const mockLiveCasinoConfigs: Record<string, Record<string, string>> = {
    evo: { PHP: 'package_a', USD: 'package_b', EUR: 'package_c' },
    pragmatic_live: { PHP: 'package_b', THB: 'package_a' },
    ezugi: { PHP: 'none', USD: 'package_a' },
};

export const mockSportsConfigs: Record<string, Record<string, string>> = {
    sbobet: { PHP: 'package_c', USD: 'package_b' },
    cmd368: { PHP: 'package_a' },
};
