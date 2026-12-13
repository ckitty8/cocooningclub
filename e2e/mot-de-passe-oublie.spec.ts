import { expect, test } from "@playwright/test";
import { mockSupabase } from "./supabaseMock";

// 13/12 : la demande de nouveau mot de passe restait sur « Envoi en cours… » sans fin
// (Supabase répondait en plus de 10 s, ou jamais). La page doit rendre la main avec un message clair.
test("mot de passe oublié : serveur muet → message clair au lieu d'une attente sans fin", async ({ page }) => {
  test.setTimeout(60_000);
  await mockSupabase(page);
  await page.route("**/__supabase/auth/v1/recover**", () => { /* ne répond jamais */ });
  await page.goto("/forgot-password");
  await page.getByLabel("Email (obligatoire)").fill("lucie@exemple.fr");
  await page.getByRole("button", { name: "Envoyer le lien" }).click();
  await expect(page.getByRole("button", { name: "Envoi en cours…" })).toBeVisible();
  await expect(page.getByText(/Le serveur met trop de temps/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Envoyer le lien" })).toBeEnabled();
});

test("mot de passe oublié : trop de demandes → message compréhensible", async ({ page }) => {
  await mockSupabase(page);
  await page.route("**/__supabase/auth/v1/recover**", route => route.fulfill({
    status: 429, json: { code: 429, error_code: "over_email_send_rate_limit", msg: "email rate limit exceeded" },
  }));
  await page.goto("/forgot-password");
  await page.getByLabel("Email (obligatoire)").fill("lucie@exemple.fr");
  await page.getByRole("button", { name: "Envoyer le lien" }).click();
  await expect(page.getByText(/Trop de demandes d'e-mail/)).toBeVisible();
});

test("mot de passe oublié : envoi accepté → confirmation", async ({ page }) => {
  await mockSupabase(page);
  await page.route("**/__supabase/auth/v1/recover**", route => route.fulfill({ json: {} }));
  await page.goto("/forgot-password");
  await page.getByLabel("Email (obligatoire)").fill("lucie@exemple.fr");
  await page.getByRole("button", { name: "Envoyer le lien" }).click();
  await expect(page.getByText("Email envoyé !")).toBeVisible();
});
