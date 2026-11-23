import { useEffect, useRef, useState, type ReactNode } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { withTimeout } from "@/utils/withTimeout";

const TENTATIVES_PROFIL = 3;
const DELAI_PROFIL_MS = 8000;
import { AuthContext, type Profile } from "@/contexts/auth";
import { estRoleSimulable, roleEffectif, roleReelDe, type RoleSimulable } from "@/lib/roles";
import { estOffreSimulee, type OffreSimulee } from "@/lib/droits";

// La simulation est propre à l'onglet (elle s'efface en le fermant).
const CLE_SIMULATION = "createur.simulation";
const CLE_OFFRE_SIMULEE = "createur.simulation.offre";

const lireOffreSimulee = (): OffreSimulee | null => {
  try {
    const valeur = sessionStorage.getItem(CLE_OFFRE_SIMULEE);
    return estOffreSimulee(valeur) ? valeur : null;
  } catch {
    return null;
  }
};

const ecrireOffreSimulee = (offre: OffreSimulee | null) => {
  try {
    if (offre) sessionStorage.setItem(CLE_OFFRE_SIMULEE, offre);
    else sessionStorage.removeItem(CLE_OFFRE_SIMULEE);
  } catch {
    // Stockage indisponible : l'offre simulée reste en mémoire.
  }
};

const lireSimulation = (): RoleSimulable | null => {
  try {
    const valeur = sessionStorage.getItem(CLE_SIMULATION);
    return estRoleSimulable(valeur) ? valeur : null;
  } catch {
    return null;
  }
};

const ecrireSimulation = (role: RoleSimulable | null) => {
  try {
    if (role) sessionStorage.setItem(CLE_SIMULATION, role);
    else sessionStorage.removeItem(CLE_SIMULATION);
  } catch {
    // Stockage indisponible (navigation privée stricte) : la simulation reste en mémoire.
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  // Dernier utilisateur connu, lu par refreshProfile : évite qu'un appel juste
  // après un changement d'utilisateur recharge le profil de l'ancien.
  const userIdRef = useRef<string | null>(null);
  const [simulationDemandee, setSimulationDemandee] = useState<RoleSimulable | null>(lireSimulation);
  const [offreDemandee, setOffreDemandee] = useState<OffreSimulee | null>(lireOffreSimulee);

  // Seul le créateur peut simuler : pour tout autre compte, la valeur est ignorée.
  const roleReel = profile ? roleReelDe(profile, user?.email) : null;
  const simulation = roleReel === "createur" ? simulationDemandee : null;
  const role = roleEffectif(roleReel, simulation);

  // L'offre simulée ne vaut que pendant la simulation d'une adhérente.
  const offreSimulee = simulation === "membre" ? offreDemandee : null;

  const simuler = (nouveauRole: RoleSimulable | null) => {
    if (roleReel !== "createur") return;
    setSimulationDemandee(nouveauRole);
    ecrireSimulation(nouveauRole);
    if (nouveauRole !== "membre") {
      setOffreDemandee(null);
      ecrireOffreSimulee(null);
    }
  };

  const simulerOffre = (offre: OffreSimulee | null) => {
    if (roleReel !== "createur") return;
    setOffreDemandee(offre);
    ecrireOffreSimulee(offre);
  };

  // Lecture du profil : jusqu'à 3 tentatives de 8 s (23/11 : Supabase a mis jusqu'à 12 s à répondre,
  // une seule tentative de 5 s laissait la personne bloquée sur la page de connexion).
  const fetchProfile = async (userId: string) => {
    try {
      for (let tentative = 1; tentative <= TENTATIVES_PROFIL; tentative++) {
        try {
          // maybeSingle() : pas d'erreur PGRST116 si aucune ligne (cas
          // auth.users.id ≠ utilisateurs.id), on récupère juste data = null.
          const { data, error } = await withTimeout(
            supabase
              .from("utilisateurs")
              .select("*")
              .eq("id", userId)
              .maybeSingle(),
            DELAI_PROFIL_MS,
          );
          if (error) {
            console.error("fetchProfile error:", error.message, error.code);
            if (tentative < TENTATIVES_PROFIL) continue; // erreur passagère du serveur : on réessaie
          }
          setProfile((data as Profile) ?? null);
          return;
        } catch (err) {
          console.error(`[AuthContext.fetchProfile] tentative ${tentative} :`, err);
          if (tentative === TENTATIVES_PROFIL) setProfile(null);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (userIdRef.current) await fetchProfile(userIdRef.current);
  };

  useEffect(() => {
    // onAuthStateChange est la source unique de vérité
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      userIdRef.current = session?.user?.id ?? null;

      if (session?.user) {
        // TOKEN_REFRESHED se déclenche automatiquement (ex: quand l'onglet
        // reprend le focus après être resté en arrière-plan) sans que
        // l'utilisateur ou son profil n'aient changé. Ne pas repasser
        // `loading` à true dans ce cas : RoleGuard démonterait la page en
        // cours (et donc toute modale ouverte / saisie en cours) le temps
        // du rechargement, alors que rien n'a réellement changé.
        if (event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
          return;
        }
        // Marque le profile comme en cours de chargement pour que le
        // Login (et tout autre consumer) puisse savoir qu'on attend
        // encore le résultat du fetchProfile.
        setLoading(true);
        // Defer hors du callback pour éviter les deadlocks Supabase
        setTimeout(() => {
          fetchProfile(session.user.id);
        }, 0);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSimulationDemandee(null);
    ecrireSimulation(null);
    setOffreDemandee(null);
    ecrireOffreSimulee(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, roleReel, role, simulation, simuler, offreSimulee, simulerOffre, loading, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
