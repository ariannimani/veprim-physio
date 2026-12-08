import { launchServices, type Service } from "../../data/services";
import type { ServiceRecord } from "../api/types";

/** Photo for a service added in the dashboard, which has no photo of its own yet. */
const FALLBACK_PHOTO = "/photos/hands.jpg";

/**
 * Turns the saved services into what the public pages show. Name, summary,
 * duration and price come from the saved record. Photo and long description
 * come from the site's own list when it knows the service; a service added in
 * the dashboard gets a general photo and its summary as the description.
 */
export function toPublicServices(records: ServiceRecord[]): Service[] {
  return records
    .filter((record) => record.active)
    .map((record, index) => {
      const known = launchServices.find((service) => service.id === record.id);
      return {
        id: record.id,
        minutes: record.minutes,
        priceEur: record.priceEur,
        name: record.name,
        summary: record.summary,
        description: known?.description ?? record.summary,
        photo: known?.photo ?? FALLBACK_PHOTO,
        photoAlt: known?.photoAlt ?? record.name,
        tone: known?.tone ?? (index % 2 === 0 ? "sand" : "teal"),
        featured: known?.featured ?? false,
      };
    });
}
