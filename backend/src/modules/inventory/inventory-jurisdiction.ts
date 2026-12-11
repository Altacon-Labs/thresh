export type JurisdictionProfile = {
  countryCode: string;
  countryName: string;
  currencyCode: string;
  currencyMinorUnit: number;
  timeZone: string;
  locale: string;
};

export const jurisdictionProfiles: Record<string, JurisdictionProfile> = {
  NG: {
    countryCode: 'NG',
    countryName: 'Nigeria',
    currencyCode: 'NGN',
    currencyMinorUnit: 2,
    timeZone: 'Africa/Lagos',
    locale: 'en-NG',
  },
  GH: {
    countryCode: 'GH',
    countryName: 'Ghana',
    currencyCode: 'GHS',
    currencyMinorUnit: 2,
    timeZone: 'Africa/Accra',
    locale: 'en-GH',
  },
  KE: {
    countryCode: 'KE',
    countryName: 'Kenya',
    currencyCode: 'KES',
    currencyMinorUnit: 2,
    timeZone: 'Africa/Nairobi',
    locale: 'en-KE',
  },
};

export function resolveJurisdiction(countryCode?: string): JurisdictionProfile {
  const normalized = countryCode?.trim().toUpperCase();
  if (normalized && jurisdictionProfiles[normalized]) return jurisdictionProfiles[normalized];
  if (normalized) {
    return {
      countryCode: normalized,
      countryName: normalized,
      currencyCode: 'USD',
      currencyMinorUnit: 2,
      timeZone: 'UTC',
      locale: 'en',
    };
  }
  return jurisdictionProfiles.NG;
}

export function resolveJurisdictionForConfig(countryCode?: string, currencyCode?: string, timeZone?: string) {
  const profile = resolveJurisdiction(countryCode);
  return {
    ...profile,
    ...(currencyCode?.trim() ? { currencyCode: currencyCode.trim().toUpperCase() } : {}),
    ...(timeZone?.trim() ? { timeZone: timeZone.trim() } : {}),
  };
}
