import { demoApi } from "./demo";
import { httpApi } from "./http";
import type { ClinicApi } from "./types";

export * from "./types";

/*
 * Which booking backend the site talks to is fixed when the site is built:
 *
 *   NEXT_PUBLIC_API_MODE=live   the real API at /api/* (Cloudflare Worker + D1)
 *   anything else               demo mode: data stays in the visitor's browser
 *
 * Demo mode is the default so that a build can never claim to take real
 * bookings by accident. It says "demo" on screen wherever it is active.
 */
export const api: ClinicApi = process.env.NEXT_PUBLIC_API_MODE === "live" ? httpApi : demoApi;
