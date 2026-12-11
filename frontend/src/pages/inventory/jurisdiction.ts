export type JurisdictionProfile = {
  countryCode: string;
  countryName: string;
  currencyCode: string;
  currencyMinorUnit: number;
  timeZone: string;
  locale: string;
};

export const jurisdictionProfiles: Record<string, JurisdictionProfile> = {
  NG: { countryCode: 'NG', countryName: 'Nigeria', currencyCode: 'NGN', currencyMinorUnit: 2, timeZone: 'Africa/Lagos', locale: 'en-NG' },
  GH: { countryCode: 'GH', countryName: 'Ghana', currencyCode: 'GHS', currencyMinorUnit: 2, timeZone: 'Africa/Accra', locale: 'en-GH' },
  KE: { countryCode: 'KE', countryName: 'Kenya', currencyCode: 'KES', currencyMinorUnit: 2, timeZone: 'Africa/Nairobi', locale: 'en-KE' },
};

export function resolveJurisdiction(countryCode?: string, currencyCode?: string) {
  const profile = countryCode ? jurisdictionProfiles[countryCode.toUpperCase()] : undefined;
  if (profile) return currencyCode ? { ...profile, currencyCode: currencyCode.toUpperCase() } : profile;
  return {
    countryCode: countryCode?.toUpperCase() ?? 'NG',
    countryName: countryCode?.toUpperCase() ?? 'Nigeria',
    currencyCode: currencyCode?.toUpperCase() ?? 'USD',
    currencyMinorUnit: 2,
    timeZone: 'UTC',
    locale: 'en',
  } satisfies JurisdictionProfile;
}
