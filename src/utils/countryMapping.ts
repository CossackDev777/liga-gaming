export function getCountryName(countryCode: string): string {
    try {
        const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
        return regionNames.of(countryCode.toUpperCase()) || countryCode;
    } catch {
        return countryCode;
    }
}
