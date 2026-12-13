// Liens reçus par e-mail de Supabase (mot de passe oublié, confirmation) : Supabase ajoute à l'adresse
// un fragment « #access_token=…&type=recovery » ou, si le lien n'est plus valide, « #error=…&error_code=… ».
// La bibliothèque Supabase lit puis EFFACE ce fragment dès le chargement du site : on le garde ici,
// lu au tout premier import (avant la création du client Supabase, voir main.tsx).

export interface LienAuth {
  /** « recovery » pour un lien de mot de passe oublié. */
  type: string | null;
  /** Code d'erreur de Supabase (ex. « otp_expired ») si le lien n'est plus valide. */
  erreur: string | null;
}

export const lireLienAuth = (fragment: string): LienAuth => {
  const params = new URLSearchParams(fragment.replace(/^#/, ""));
  const erreur = params.get("error_code") || params.get("error");
  return { type: params.get("type"), erreur: erreur || null };
};

/** Fragment de l'adresse au chargement du site, avant que Supabase ne l'efface. */
export const FRAGMENT_INITIAL = typeof window !== "undefined" ? window.location.hash : "";

/** Lien de mot de passe oublié (valide ou non) : à afficher sur /reset-password. */
export const estLienRecuperation = (fragment: string): boolean => {
  const lien = lireLienAuth(fragment);
  return lien.type === "recovery";
};
