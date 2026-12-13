import { describe, expect, it } from "vitest";
import { estLienRecuperation, lireLienAuth } from "./lienAuth";

describe("lireLienAuth", () => {
  it("lien de mot de passe oublié", () => {
    expect(lireLienAuth("#access_token=abc&refresh_token=r&type=recovery")).toEqual({ type: "recovery", erreur: null });
    expect(estLienRecuperation("#access_token=abc&type=recovery")).toBe(true);
  });
  it("lien expiré ou déjà utilisé", () => {
    expect(lireLienAuth("#error=access_denied&error_code=otp_expired&error_description=Email+link")).toEqual({ type: null, erreur: "otp_expired" });
    expect(lireLienAuth("#error=server_error").erreur).toBe("server_error");
  });
  it("adresse sans fragment", () => {
    expect(lireLienAuth("")).toEqual({ type: null, erreur: null });
    expect(estLienRecuperation("#offres")).toBe(false);
  });
});
