import { expect, test } from "@playwright/test";
import { mockSupabase } from "./supabaseMock";
import { profilTest } from "./session";

// 23/11 : Supabase a mis jusqu'à 12 s à accepter le mot de passe et la lecture du profil a échoué une fois :
// la page de connexion affichait « Connexion en attente trop longue ». La connexion doit maintenant aboutir.
test("connexion : serveur lent et profil en erreur une fois → la connexion aboutit quand même", async ({ page }) => {
  test.setTimeout(60_000);
  const profil = profilTest();
  await mockSupabase(page, { profil });

  const base64url = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const jeton = `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url({ sub: profil.id, role: "authenticated", exp })}.signature`;
  const utilisateur = { id: profil.id, aud: "authenticated", role: "authenticated", email: profil.email, app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };

  // Mot de passe accepté au bout de 12 s, comme le 23/11.
  await page.route("**/__supabase/auth/v1/token**", async route => {
    await new Promise(r => setTimeout(r, 12_000));
    await route.fulfill({ json: { access_token: jeton, refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: exp, user: utilisateur } });
  });
  await page.route("**/__supabase/auth/v1/user**", route => route.fulfill({ json: utilisateur }));
  // Première lecture du profil en erreur (API Supabase figée), les suivantes répondent.
  let lectures = 0;
  await page.route("**/__supabase/rest/v1/utilisateurs**", async route => {
    lectures += 1;
    if (lectures === 1) return route.fulfill({ status: 503, json: { code: "PGRST002", message: "Could not query the database for the schema cache" } });
    return route.fallback();
  });

  await page.goto("/login");
  await page.getByLabel("Email (obligatoire)").fill(profil.email);
  await page.getByLabel("Mot de passe (obligatoire)").fill("motdepasse-test");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await expect(page).toHaveURL(/\/admin\/dashboard/, { timeout: 40_000 });
  await expect(page.getByText(/attente trop longue|plus de temps que prévu/)).toHaveCount(0);
  expect(lectures).toBeGreaterThanOrEqual(2);
});
