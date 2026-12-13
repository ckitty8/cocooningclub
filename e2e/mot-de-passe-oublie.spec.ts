import { expect, test } from "@playwright/test";
import { mockSupabase } from "./supabaseMock";
import { profilTest } from "./session";

// 13/12 : le lien « mot de passe oublié » reçu par e-mail ne menait à rien. Supabase lit le jeton
// de l'adresse dès le chargement du site, AVANT que la page /reset-password (chargée à la demande)
// n'écoute l'événement PASSWORD_RECOVERY : la page restait sur « Vérification du lien en cours… ».

const base64url = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");

test("lien de réinitialisation valide → le formulaire du nouveau mot de passe s'affiche et enregistre", async ({ page }) => {
  const profil = profilTest();
  await mockSupabase(page, { profil });
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const jeton = `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url({ sub: profil.id, role: "authenticated", exp, amr: [{ method: "recovery", timestamp: exp - 10 }] })}.signature`;
  const utilisateur = { id: profil.id, aud: "authenticated", role: "authenticated", email: profil.email, app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
  let motDePasseEnvoye: unknown = null;
  await page.route("**/__supabase/auth/v1/user**", async route => {
    if (route.request().method() === "PUT") motDePasseEnvoye = route.request().postDataJSON()?.password;
    await route.fulfill({ json: utilisateur });
  });

  // Lien tel que Supabase le renvoie (domaine nu → www, le fragment est conservé).
  await page.goto(`/reset-password#access_token=${jeton}&expires_at=${exp}&expires_in=3600&refresh_token=r&token_type=bearer&type=recovery`);

  await expect(page.getByLabel("Nouveau mot de passe (obligatoire)")).toBeVisible({ timeout: 15_000 });
  await page.getByLabel("Nouveau mot de passe (obligatoire)").fill("nouveau-mdp-123");
  await page.getByLabel("Confirmer le mot de passe (obligatoire)").fill("nouveau-mdp-123");
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(page.getByRole("heading", { name: "Mot de passe mis à jour" })).toBeVisible();
  expect(motDePasseEnvoye).toBe("nouveau-mdp-123");
});

test("lien arrivé sur l'accueil (adresse de repli de Supabase) → renvoyé vers le formulaire", async ({ page }) => {
  const profil = profilTest();
  await mockSupabase(page, { profil });
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const jeton = `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url({ sub: profil.id, role: "authenticated", exp })}.signature`;
  const utilisateur = { id: profil.id, aud: "authenticated", role: "authenticated", email: profil.email, app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
  await page.route("**/__supabase/auth/v1/user**", route => route.fulfill({ json: utilisateur }));

  await page.goto(`/#access_token=${jeton}&expires_at=${exp}&expires_in=3600&refresh_token=r&token_type=bearer&type=recovery`);
  await expect(page).toHaveURL(/\/reset-password/, { timeout: 15_000 });
  await expect(page.getByLabel("Nouveau mot de passe (obligatoire)")).toBeVisible({ timeout: 15_000 });
});

test("lien expiré ou déjà utilisé → message clair et lien pour en demander un nouveau", async ({ page }) => {
  await mockSupabase(page, {});
  await page.goto("/reset-password#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired");
  await expect(page.getByText(/n'est plus valide/)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Vérification du lien en cours…")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Demander un nouveau lien" })).toBeVisible();
});
