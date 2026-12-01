import { expect, test } from "@playwright/test";
import { mockSupabase } from "./supabaseMock";
import { connecterEn, profilTest } from "./session";

const vrai = {
  id: "eeeeeeee-0000-4000-8000-000000000011", prenom: null, nom: null, email: "lucie@exemple.fr", telephone: "0600000000",
  message: null, cree_le: "2026-11-30T10:00:00Z", lu: false, indesirable: false, motif_indesirable: null,
  reponses: { Nom: "Durand", Email: "lucie@exemple.fr", Message: "Bonjour", "Prénom": "Lucie" },
};
const robot = {
  id: "eeeeeeee-0000-4000-8000-000000000012", prenom: null, nom: null, email: "alexis.felten7504@probox.my.id",
  telephone: "0723926732", message: null, cree_le: "2026-11-12T08:33:00Z", lu: false, indesirable: true,
  motif_indesirable: "contient un lien ; adresse e-mail jetable",
  reponses: { Nom: "Felten", Email: "alexis.felten7504@probox.my.id", Message: "Planning : https://unpartage.online/fr/asso/x" },
};

test("Formulaire de contact : les messages indésirables sont rangés à part et récupérables", async ({ page }) => {
  const admin = profilTest();
  const mock = await mockSupabase(page, { profil: admin, messagesContact: [vrai, robot] });
  await page.setViewportSize({ width: 1280, height: 900 });
  await connecterEn(page, admin);
  await page.goto("/admin/formulaire");

  // Le compteur ne compte que le vrai message ; le robot n'est pas dans la liste principale.
  const onglet = page.getByRole("button", { name: /Messages reçus/ });
  await onglet.click();
  await expect(onglet).toContainText("1");
  await expect(page.getByText("Durand lucie@exemple.fr")).toBeVisible();
  await expect(page.getByText(/Felten/)).toBeHidden();

  // Section « Indésirables » repliée, puis dépliée avec ses motifs.
  await page.getByRole("button", { name: /Indésirables \(1\)/ }).click();
  await expect(page.getByText("contient un lien", { exact: true })).toBeVisible();
  await expect(page.getByText("adresse e-mail jetable", { exact: true })).toBeVisible();

  // Faux positif : on le remet dans la boîte.
  await page.getByText(/Felten/).first().click();
  await expect(page.getByRole("button", { name: "Répondre dans Gmail" })).toHaveCount(0);
  await page.getByRole("button", { name: "Ce n'est pas un indésirable" }).click();
  await expect.poll(() => mock.updates.contact_messages?.[0]).toEqual({ indesirable: false });
  await expect(page.getByRole("button", { name: /Indésirables/ })).toHaveCount(0);
  await expect(onglet).toContainText("2");

  // Et l'inverse : un message de la boîte rangé à la main.
  await page.getByText("Durand lucie@exemple.fr").click();
  await page.getByRole("button", { name: "Indésirable", exact: true }).click();
  await expect.poll(() => mock.updates.contact_messages?.[1]).toEqual({ indesirable: true, motif_indesirable: "rangé à la main" });
  await expect(page.getByRole("button", { name: /Indésirables \(1\)/ })).toBeVisible();

  // Suppression définitive après confirmation.
  page.once("dialog", d => d.accept());
  await page.getByRole("button", { name: /Indésirables \(1\)/ }).click();
  await page.getByRole("button", { name: "Tout supprimer" }).click();
  await expect.poll(() => mock.deletes.contact_messages?.length).toBe(1);
  await expect(page.getByRole("button", { name: /Indésirables/ })).toHaveCount(0);
});
