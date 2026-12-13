import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AuthLayout from "@/components/auth/AuthLayout";
import { boutonEnvoi, champ, libelle } from "@/components/auth/classes";
import Requis from "@/components/Requis";
import { FRAGMENT_INITIAL, lireLienAuth } from "@/lib/lienAuth";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [etat, setEtat] = useState<"verification" | "pret" | "invalide">("verification");
  const [done, setDone] = useState(false);

  // Le lien de l'e-mail arrive avec « #access_token=…&type=recovery ». Supabase le lit dès le chargement
  // du site, souvent AVANT l'affichage de cette page (chargée à la demande) : l'événement
  // PASSWORD_RECOVERY est alors déjà passé. On regarde donc aussi s'il y a une session ouverte.
  useEffect(() => {
    const lien = lireLienAuth(window.location.hash || FRAGMENT_INITIAL);
    if (lien.erreur) {
      setEtat("invalide");
      return;
    }
    let fini = false;
    const pret = () => { if (!fini) { fini = true; setEtat("pret"); } };
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) pret();
    });
    void supabase.auth.getSession().then(({ data }) => { if (data.session) pret(); });
    // Sans session au bout de 15 s, le lien n'a pas été accepté (déjà utilisé, expiré ou incomplet).
    const minuteur = window.setTimeout(() => { if (!fini) { fini = true; setEtat("invalide"); } }, 15_000);
    return () => { fini = true; window.clearTimeout(minuteur); listener.subscription.unsubscribe(); };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError("Erreur lors de la mise à jour. Réessayez.");
      setLoading(false);
    } else {
      setDone(true);
      setTimeout(() => navigate("/login"), 3000);
    }
  };

  if (done) {
    return (
      <AuthLayout titre="Mot de passe mis à jour" retour={{ to: "/login", libelle: "Aller à la connexion" }}>
        <div className="space-y-3 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Vous allez être redirigé vers la page de connexion…</p>
        </div>
      </AuthLayout>
    );
  }

  if (etat !== "pret") {
    return (
      <AuthLayout titre="Nouveau mot de passe" retour={{ to: "/login", libelle: "Retour à la connexion" }}>
        <div className="space-y-3 text-center">
          {etat === "verification" ? (
            <p className="text-sm text-muted-foreground">Vérification du lien en cours…</p>
          ) : (
            <p className="text-sm text-foreground" role="alert">
              Ce lien n'est plus valide : il a déjà servi ou il a expiré. Un lien ne sert qu'une fois
              et reste valable 1 heure. Demandez-en un nouveau et cliquez sur le dernier e-mail reçu.
            </p>
          )}
          <p className="text-sm">
            <Link to="/forgot-password" className="text-terracotta hover:underline">
              Demander un nouveau lien
            </Link>
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout titre="Nouveau mot de passe" sousTitre="Choisissez un nouveau mot de passe d'au moins 6 caractères.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="mot-de-passe" className={libelle}>Nouveau mot de passe<Requis /></label>
          <input
            id="mot-de-passe"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            className={champ}
            placeholder="••••••••"
          />
        </div>
        <div>
          <label htmlFor="confirmation" className={libelle}>Confirmer le mot de passe<Requis /></label>
          <input
            id="confirmation"
            type="password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            required
            autoComplete="new-password"
            className={champ}
            placeholder="••••••••"
          />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <button type="submit" disabled={loading} className={boutonEnvoi}>
          {loading ? "Enregistrement…" : "Enregistrer le mot de passe"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
