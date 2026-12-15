import logoAsset from "@/assets/anga-logo.png.asset.json";
import wordmarkAsset from "@/assets/anga-wordmark.png.asset.json";
import heroAsset from "@/assets/anga-cleaning-hero.webp.asset.json";
import residentialAsset from "@/assets/service-residential.webp.asset.json";
import commercialAsset from "@/assets/service-commercial.webp.asset.json";
import windowsAsset from "@/assets/service-windows.webp.asset.json";
import guttersAsset from "@/assets/service-gutters.webp.asset.json";
import housesAsset from "@/assets/space-houses.webp.asset.json";
import apartmentsAsset from "@/assets/space-apartments.webp.asset.json";
import officesAsset from "@/assets/space-offices.webp.asset.json";
import supermarketsAsset from "@/assets/space-supermarkets.webp.asset.json";
import exteriorWindowsAsset from "@/assets/space-windows.webp.asset.json";
import kitchenAsset from "@/assets/detail-kitchen.webp.asset.json";
import bathroomAsset from "@/assets/detail-bathroom.webp.asset.json";
import meetingRoomAsset from "@/assets/detail-meeting-room.webp.asset.json";
import storeEntranceAsset from "@/assets/detail-store-entrance.webp.asset.json";
import interiorWindowsAsset from "@/assets/detail-interior-windows.webp.asset.json";
import downspoutsAsset from "@/assets/detail-downspouts.webp.asset.json";
import loadingLogoAsset from "@/assets/anga-loading-logo.png.asset.json";
import type { LegacyServiceId, ServiceCategory } from "@/data/services";
import type { Lang } from "@/lib/types";

export const brand = {
  name: "GROUPE SERVICES ENTRETIEN ANGA",
  shortName: "ANGA",
  logo: logoAsset.url,
  wordmarkLogo: wordmarkAsset.url,
  heroImage: heroAsset.url,
  loadingLogo: loadingLogoAsset.url,
};

export const categoryImages: Record<ServiceCategory, string> = {
  residential: residentialAsset.url,
  commercial: commercialAsset.url,
  windows: windowsAsset.url,
  gutters: guttersAsset.url,
};

// Illustrative photos, not ANGA's own jobs. Each type of space has its own card photo and two
// photos on its services screen, so no screen repeats another screen's picture.
export const spaceImages: Record<LegacyServiceId, string> = {
  houses: housesAsset.url,
  apartments: apartmentsAsset.url,
  offices: officesAsset.url,
  supermarkets: supermarketsAsset.url,
  windows: exteriorWindowsAsset.url,
  gutters: guttersAsset.url,
};
export const spacePhotos: Record<LegacyServiceId, readonly [string, string]> = {
  houses: [housesAsset.url, kitchenAsset.url],
  apartments: [apartmentsAsset.url, bathroomAsset.url],
  offices: [officesAsset.url, meetingRoomAsset.url],
  supermarkets: [supermarketsAsset.url, storeEntranceAsset.url],
  windows: [interiorWindowsAsset.url, exteriorWindowsAsset.url],
  gutters: [guttersAsset.url, downspoutsAsset.url],
};

export const languages: Lang[] = ["fr", "en", "es"];
export const languageNames: Record<Lang, string> = {
  fr: "Français",
  en: "English",
  es: "Español",
};

export function toLang(value: string | undefined): Lang {
  return value === "en" || value === "es" ? value : "fr";
}
export function isLang(value: string): value is Lang {
  return value === "fr" || value === "en" || value === "es";
}
