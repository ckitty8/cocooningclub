import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AuthLayout from "@/components/auth/AuthLayout";
import { boutonEnvoi, champ, libelle } from "@/components/auth/classes";
import Requis from "@/components/Requis";

const DELAI_ENVOI_MS = 20_000;
const MESSAGE_DELAI =
  "Le serveur met trop de temps à répondre. Si l'e-mail arrive quand même dans quelques minutes (pense aux spams), utilise-le ; sinon réessaie un peu plus tard.";

const messageErreurEnvoi = (erreur: { message?: string; status?: number }) => {
  const texte = erreur.message ?? "";
  if (erreur.status === 429 || /rate limit|security purposes|after \d+ seconds/i.test(texte)) {
    return "Trop de demandes d'e-mail en peu de temps. Attends quelques minutes puis réessaie.";
  }
  if (erreur.status === 504 || /timeout|deadline/i.test(texte)) return MESSAGE_DELAI;
  return texte || "L'envoi n'a pas abouti. Réessaie dans un instant.";
};

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Toujours rediriger vers la prod pour éviter les soucis de previews Vercel.
    // Override possible via VITE_SITE_URL si besoin (dev local).
    const siteUrl = import.meta.env.VITE_SITE_URL || "https://lecocooningclub.fr";
    // 13/12 : Supabase a mis plus de 10 s à répondre (504) ou n'a jamais répondu pendant l'envoi de l'e-mail :
    // le bouton restait sur « Envoi en cours… » sans fin. On n'attend plus que DELAI_ENVOI_MS.
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const delai = new Promise<"delai">(resolve => { minuteur = setTimeout(() => resolve("delai"), DELAI_ENVOI_MS); });
    try {
      const resultat = await Promise.race([
        supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${siteUrl}/reset-password` }),
        delai,
      ]);
      if (resultat === "delai") setError(MESSAGE_DELAI);
      else if (resultat.error) setError(messageErreurEnvoi(resultat.error));
      else setSent(true);
    } catch {
      setError(MESSAGE_DELAI);
    } finally {
      clearTimeout(minuteur);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      titre="Mot de passe oublié"
      sousTitre="Saisissez votre adresse email : vous recevrez un lien pour créer un nouveau mot de passe."
      retour={{ to: "/login", libelle: "Retour à la connexion" }}
    >
      {sent ? (
        <div className="space-y-3 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" aria-hidden="true" />
          <h2 className="font-brand text-2xl text-foreground">Email envoyé !</h2>
          <p className="text-sm text-muted-foreground">
            Vérifiez votre boîte mail à <strong>{email}</strong>.
            Cliquez sur le lien reçu pour choisir un nouveau mot de passe.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className={libelle}>Email<Requis /></label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
              className={champ}
              placeholder="votre@email.com"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button type="submit" disabled={loading} className={boutonEnvoi}>
            {loading ? "Envoi en cours…" : "Envoyer le lien"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;
