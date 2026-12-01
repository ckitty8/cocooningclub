-- RETOUR ARRIÈRE de migration-totale.sql (à n'utiliser qu'en cas de problème).
-- ATTENTION : supprime les formules, les adhésions et les bulletins enregistrés, ainsi que les
-- colonnes « commune » et « activité » des fiches. Les rôles déjà passés de « inscrit » à « membre »
-- par une validation d'adhésion ne sont pas remis en arrière. Faire une sauvegarde avant.
-- admin_dispo_le (20261023000009) reste réservée aux administrateurs : ce verrou n'est pas levé par le retour arrière.
-- decrement_atelier_spots (20261023000010), fonction morte, n'est pas recréée.
-- Les tables de sauvegarde supprimées par 20261023000008 (6 inscriptions de test d'avril) ne sont PAS recréées.
-- Sans la fonction supprimer_membre, le bouton « Supprimer » de l'admin échoue : revenir aussi au code précédent.
-- Si migration-deploiement.sql a été appliquée, lancer D'ABORD retour-arriere-deploiement.sql (sinon « antennes » n'existe plus).
-- Nettoyage premium / mot_de_passe_hash (20261024000000) : les valeurs d'enum retirées et la colonne vide ne sont PAS
-- recréées (inutilisées). Purge RGPD (20261024000001) : retirée ci-dessous (fonction et jobs pg_cron).
BEGIN;
DO $$
BEGIN
  IF to_regclass('cron.job') IS NOT NULL THEN
    PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname IN ('purger_donnees_anciennes_daily', 'depublier_ateliers_passes_daily');
  END IF;
END
$$;
DROP FUNCTION IF EXISTS private.purger_donnees_anciennes();
-- Messages indésirables (20261201000000) : les messages mis de côté reviennent dans « Messages reçus » ;
-- le contrôle des messages de contact revient à celui de 20261016000000 (sans limite par téléphone).
CREATE OR REPLACE FUNCTION private.valider_contact_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_catalog
AS $f$
DECLARE
  v_valeur TEXT;
BEGIN
  IF NOT private.est_client_non_admin() THEN
    RETURN NEW;
  END IF;
  NEW.email     := NULLIF(trim(NEW.email), '');
  NEW.telephone := NULLIF(trim(NEW.telephone), '');
  IF NEW.email IS NOT NULL AND NOT private.email_valide(NEW.email) THEN
    RAISE EXCEPTION 'Adresse email invalide.';
  END IF;
  IF NEW.telephone IS NOT NULL AND NOT private.telephone_valide(NEW.telephone) THEN
    RAISE EXCEPTION 'Numéro de téléphone invalide.';
  END IF;
  IF NEW.reponses IS NULL OR jsonb_typeof(NEW.reponses) <> 'object'
     OR (SELECT count(*) FROM jsonb_object_keys(NEW.reponses)) > 30 THEN
    RAISE EXCEPTION 'Message invalide.';
  END IF;
  FOR v_valeur IN SELECT value FROM jsonb_each_text(NEW.reponses) LOOP
    IF length(v_valeur) > 2000 THEN
      RAISE EXCEPTION 'Votre message est trop long (2 000 caractères maximum par champ).';
    END IF;
  END LOOP;
  PERFORM private.verifier_limite_envois('contact', 'ip:' || private.ip_client(), 5, INTERVAL '1 hour');
  PERFORM private.verifier_limite_envois('contact', 'email:' || lower(NEW.email), 3, INTERVAL '1 hour');
  PERFORM private.verifier_limite_envois('contact', 'global', 30, INTERVAL '1 hour');
  RETURN NEW;
END;
$f$;
REVOKE EXECUTE ON FUNCTION private.valider_contact_message() FROM PUBLIC;
DROP FUNCTION IF EXISTS private.motif_contact_indesirable(UUID, TEXT, TEXT, JSONB, TIMESTAMPTZ);
DROP INDEX IF EXISTS public.idx_contact_messages_telephone;
ALTER TABLE public.contact_messages DROP COLUMN IF EXISTS indesirable, DROP COLUMN IF EXISTS motif_indesirable;
-- Affichage public des ateliers (20261117000001) : le réglage est perdu (le site revient à l'affichage par défaut).
DROP TABLE IF EXISTS public.parametres_affichage_ateliers;
-- Envies d'ateliers (20261117000000) : les envies reçues et le plafond du matériel sont perdus.
DROP TABLE IF EXISTS public.envies_ateliers, public.parametres_envies;
DROP FUNCTION IF EXISTS private.preparer_envie_atelier();
-- Choix « Je serai présente » proposés par atelier (20261112000000) : les réglages sont perdus (les trois choix reviennent partout).
ALTER TABLE public.ateliers DROP CONSTRAINT IF EXISTS ateliers_creneaux_proposes_valeurs, DROP COLUMN IF EXISTS creneaux_proposes;
-- Instagram de la pré-inscription (20261106000002) : les comptes donnés sont perdus.
ALTER TABLE public.inscriptions DROP CONSTRAINT IF EXISTS inscriptions_instagram_longueur, DROP COLUMN IF EXISTS instagram;
ALTER TABLE public.pre_inscriptions_secours DROP COLUMN IF EXISTS instagram;
-- Journée / matin / après-midi des ateliers Business (20261106000001) : les réponses données sont perdues.
ALTER TABLE public.inscriptions DROP CONSTRAINT IF EXISTS inscriptions_creneau_valeurs, DROP COLUMN IF EXISTS creneau;
ALTER TABLE public.pre_inscriptions_secours DROP COLUMN IF EXISTS creneau;
-- Espace Coworking (20261106000000) : retiré des formules puis supprimé, seulement s'il n'a encore aucun atelier
-- (sinon la suppression est refusée : déplacer ou supprimer ces ateliers d'abord).
DELETE FROM public.formule_espaces WHERE espace_id IN (SELECT id FROM public.espaces WHERE slug = 'coworking')
  AND NOT EXISTS (SELECT 1 FROM public.ateliers a JOIN public.espaces e ON e.id = a.espace_id WHERE e.slug = 'coworking');
DELETE FROM public.espaces WHERE slug = 'coworking'
  AND NOT EXISTS (SELECT 1 FROM public.ateliers a WHERE a.espace_id = public.espaces.id);
-- Page Nos offres (20261103000000) : table des questions et colonnes de contenu supprimées ; les noms des formules
-- (L'Espace Chill, L'Espace Business, Chill + Business) et leur ordre restent (à renommer à la main si besoin).
DROP TABLE IF EXISTS public.bon_a_savoir;
ALTER TABLE public.formules DROP COLUMN IF EXISTS rythme, DROP COLUMN IF EXISTS prix_barre, DROP COLUMN IF EXISTS mise_en_avant,
  DROP COLUMN IF EXISTS activites, DROP COLUMN IF EXISTS compris;
-- Places illimitées (20261031000001) : les ateliers sans limite repassent à 10 places (à revoir à la main) avant de rendre les colonnes obligatoires.
UPDATE public.ateliers SET places_max = 10 WHERE places_max IS NULL;
UPDATE public.ateliers SET places_disponibles = places_max WHERE places_disponibles IS NULL;
ALTER TABLE public.ateliers ALTER COLUMN places_max SET NOT NULL, ALTER COLUMN places_disponibles SET NOT NULL;
-- Matin / après-midi des ateliers Business (20261031000000) : les textes saisis sont perdus.
ALTER TABLE public.ateliers DROP COLUMN IF EXISTS matin, DROP COLUMN IF EXISTS apres_midi;
-- Types de documents (20261027000001) : une valeur d'enum ne se retire pas. Les documents de type « interne »,
-- « administratif » ou « autre » repassent en « guide » ; les valeurs restent dans le type, sans effet.
UPDATE public.documents SET type = 'guide' WHERE type::text IN ('interne', 'administratif', 'autre');
-- Hobby du profil (20261027000000) : les hobbies saisis sont perdus.
ALTER TABLE public.utilisateurs DROP COLUMN IF EXISTS hobby;
-- Documents « admins » (20261026000003) : une valeur d'enum ne se retire pas. Les documents réservés aux administrateurs sont
-- repassés en « membres » (ils redeviennent visibles des membres : à vérifier avant de lancer) ; la valeur reste dans le type, sans effet.
UPDATE public.documents SET acces = 'membres' WHERE acces::text = 'admins';
-- Fiche reliée au compte en cascade (20261026000002) : les clés étrangères vers utilisateurs(id) redeviennent ON UPDATE NO ACTION
-- (un changement d'identifiant d'une fiche qui a des adhésions, inscriptions… sera de nouveau refusé).
DO $$
DECLARE c RECORD;
BEGIN
  FOR c IN SELECT conrelid::regclass AS table_ref, conname, regexp_replace(pg_get_constraintdef(oid), ' ON UPDATE CASCADE', '') AS def
             FROM pg_constraint WHERE confrelid = 'public.utilisateurs'::regclass AND contype = 'f' AND confupdtype = 'c'
  LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', c.table_ref, c.conname);
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', c.table_ref, c.conname, c.def);
  END LOOP;
END $$;
-- Date de naissance du bulletin (20261026000001) : les dates saisies sont perdues.
ALTER TABLE public.adhesions DROP COLUMN IF EXISTS date_naissance;
-- « Pas de membre sans adhésion » (20261026000000) : le rôle Membre peut de nouveau être attribué sans adhésion.
DROP TRIGGER IF EXISTS trg_utilisateurs_membre_exige_adhesion ON public.utilisateurs;
DROP FUNCTION IF EXISTS private.exiger_adhesion_pour_membre();
-- Filet de sécurité des pré-inscriptions (20261025000000) : supprime les demandes de secours encore non traitées.
DROP TABLE IF EXISTS public.pre_inscriptions_secours;
-- Droit à l'image et WhatsApp de la pré-inscription (20261025000001) : les réponses déjà données sont perdues.
DROP TRIGGER IF EXISTS trg_dater_consentements_inscription ON public.inscriptions;
DROP FUNCTION IF EXISTS private.dater_consentements_inscription();
ALTER TABLE public.inscriptions DROP COLUMN IF EXISTS autorisation_image, DROP COLUMN IF EXISTS accord_whatsapp, DROP COLUMN IF EXISTS consentements_le;
DROP FUNCTION IF EXISTS private.preparer_pre_inscription_secours();
ALTER TABLE public.ateliers DROP COLUMN IF EXISTS tarif_adherent;
DROP TRIGGER  IF EXISTS trg_verifier_validation_impayee ON public.inscriptions;
DROP FUNCTION IF EXISTS private.bloquer_validation_impayee();
DROP FUNCTION IF EXISTS public.valider_sans_paiement(uuid, text);
-- Droits par offre : retour à la définition d'avant du déclencheur des inscriptions
-- (20261015000000 : « non_requis » seulement si le tarif est <= 0).
CREATE OR REPLACE FUNCTION private.proteger_inscriptions()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public, pg_catalog
AS $$
DECLARE
  v_tarif NUMERIC;
BEGIN
  IF NOT private.est_client_non_admin() THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.utilisateur_id IS NOT NULL AND NEW.utilisateur_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'Inscription non autorisée pour un autre compte.' USING ERRCODE = '42501';
    END IF;
    SELECT a.tarif_standard INTO v_tarif FROM public.ateliers a WHERE a.id = NEW.atelier_id;
    NEW.statut          := 'en_attente';
    NEW.statut_paiement := CASE WHEN v_tarif IS NOT NULL AND v_tarif <= 0 THEN 'non_requis' ELSE 'en_attente' END;
    NEW.present         := FALSE;
    NEW.annule_le       := NULL;
    NEW.inscrit_le      := now();
    RETURN NEW;
  END IF;
  IF NEW.statut <> 'annule'
  OR NEW.id              IS DISTINCT FROM OLD.id
  OR NEW.utilisateur_id  IS DISTINCT FROM OLD.utilisateur_id
  OR NEW.atelier_id      IS DISTINCT FROM OLD.atelier_id
  OR NEW.statut_paiement IS DISTINCT FROM OLD.statut_paiement
  OR NEW.present         IS DISTINCT FROM OLD.present
  OR NEW.inscrit_le      IS DISTINCT FROM OLD.inscrit_le
  THEN
    RAISE EXCEPTION 'Modification non autorisée : vous pouvez seulement annuler votre inscription.' USING ERRCODE = '42501';
  END IF;
  NEW.annule_le := COALESCE(OLD.annule_le, now());
  RETURN NEW;
END;
$$;
DROP FUNCTION IF EXISTS public.mon_droit_atelier(uuid);
DROP FUNCTION IF EXISTS public.atelier_inclus(uuid, uuid);
ALTER TABLE public.antennes DROP COLUMN IF EXISTS gratuit_pour_tous;
DROP POLICY   IF EXISTS formules_lecture_adherente ON public.formules;
DROP VIEW     IF EXISTS public.vue_autorisation_image;
DROP FUNCTION IF EXISTS public.valider_adhesion(uuid, text, date, date);
DROP FUNCTION IF EXISTS public.expirer_adhesions();
DROP FUNCTION IF EXISTS public.supprimer_membre(uuid);
DROP TABLE    IF EXISTS public.adhesions;
DROP FUNCTION IF EXISTS private.fixer_montant_adhesion();
DROP TABLE    IF EXISTS public.formule_espaces;
DROP TABLE    IF EXISTS public.formules;
DROP SEQUENCE IF EXISTS public.adhesions_numero_seq;
ALTER TABLE public.utilisateurs DROP COLUMN IF EXISTS commune, DROP COLUMN IF EXISTS activite;
ALTER TABLE public.utilisateurs DROP CONSTRAINT IF EXISTS utilisateurs_sans_role_premium;
COMMIT;
