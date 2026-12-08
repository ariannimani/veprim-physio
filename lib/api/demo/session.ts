import { isEmail, isPassword } from "../../validation";
import { ApiError, type ClinicApi } from "../types";
import { endStaffSession, hasStaffSession, latency, log, run, startStaffSession } from "./state";

/** The demo's staff session: a flag in sessionStorage. Any well-formed email and password signs in. */
export const sessionApi: Pick<ClinicApi, "signIn" | "signOut" | "isSignedIn"> = {
  async signIn(email, password) {
    await latency(700);
    if (!isEmail(email) || !isPassword(password)) throw new ApiError("unauthorised");
    startStaffSession();
    await run((state) => log(state, { sq: "Hyrje në panel", en: "Signed in to the dashboard" }));
  },

  async signOut() {
    await run((state) => log(state, { sq: "Dalje nga paneli", en: "Signed out" }));
    endStaffSession();
  },

  async isSignedIn() {
    return hasStaffSession();
  },
};
