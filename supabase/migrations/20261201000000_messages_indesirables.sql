-- =====================================================
-- Messages de contact indésirables (01/12)
-- =====================================================
-- Le 11 et le 12/11, deux messages de robot sont passés malgré le champ piège et le délai minimal :
-- même nom, même téléphone, deux adresses jetables (…@probox.my.id) et un lien vers un faux site qui
-- reprend le nom du club (« unpartage.online/fr/asso/lecocooningclub », puis « onpartage.online/… »).
--
-- Plutôt que de refuser ces messages (le robot saurait qu'il est repéré et changerait de méthode),
-- la base les met de côté : colonne `indesirable` + `motif_indesirable`. Ils n'apparaissent plus dans
-- « Messages reçus » ni dans le compteur, mais restent consultables (et récupérables) dans
-- Admin → Formulaire de contact → Messages reçus → « Indésirables ».
--
-- Un message est mis de côté quand :
--   - il contient un lien (http://, https://, www., ou « domaine.ext/chemin ») ;
--   - l'adresse e-mail vient d'un service d'adresses jetables ;
--   - le même téléphone a déjà écrit avec une AUTRE adresse e-mail dans les 30 jours.
-- En plus : 3 messages au plus par téléphone sur 24 h (même limite que pour l'IP et l'e-mail).
--
-- Seuls les envois des visiteuses (et des comptes non administrateurs) sont contrôlés : une
-- administratrice peut toujours remettre un message dans la boîte (indesirable = false).
-- Rejouable sans risque. Les messages déjà reçus qui répondent à ces règles sont mis de côté.
-- =====================================================

ALTER TABLE public.contact_messages
  ADD COLUMN IF NOT EXISTS indesirable       BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS motif_indesirable TEXT;

COMMENT ON COLUMN public.contact_messages.indesirable IS
  'Message mis de côté par la base (lien, adresse jetable, téléphone réutilisé) : masqué de « Messages reçus ».';
COMMENT ON COLUMN public.contact_messages.motif_indesirable IS
  'Raison(s) de la mise de côté, séparées par « ; ».';

CREATE INDEX IF NOT EXISTS idx_contact_messages_telephone ON public.contact_messages (telephone, cree_le DESC)
  WHERE telephone IS NOT NULL;


-- Raison(s) pour lesquelles un message ressemble à un robot, NULL sinon.
-- SECURITY DEFINER : une visiteuse ne peut pas lire contact_messages, il faut pourtant retrouver
-- les messages précédents envoyés avec le même téléphone.
CREATE OR REPLACE FUNCTION private.motif_contact_indesirable(
  p_id UUID, p_email TEXT, p_telephone TEXT, p_reponses JSONB, p_le TIMESTAMPTZ
)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_motifs  TEXT[] := '{}';
  v_texte   TEXT;
  v_domaine TEXT;
BEGIN
  SELECT string_agg(value, ' ') INTO v_texte
  FROM jsonb_each_text(COALESCE(p_reponses, '{}'::jsonb));

  IF v_texte ~* '(https?://|www\.|[a-z0-9-]+\.[a-z]{2,}/[^\s]*[a-z0-9])' THEN
    v_motifs := v_motifs || 'contient un lien'::text;
  END IF;

  v_domaine := lower(split_part(COALESCE(p_email, ''), '@', 2));
  IF v_domaine <> '' AND (
       v_domaine LIKE '%.my.id'
    OR v_domaine IN (
         'yopmail.com', 'yopmail.fr', 'yopmail.net', 'mailinator.com', 'guerrillamail.com', 'guerrillamail.net',
         'sharklasers.com', 'grr.la', '10minutemail.com', '10minutemail.net', 'temp-mail.org', 'tempmail.com',
         'tempmail.net', 'trashmail.com', 'trashmail.fr', 'jetable.org', 'mailnesia.com', 'dispostable.com',
         'getnada.com', 'maildrop.cc', 'mohmal.com', 'emailondeck.com', 'throwawaymail.com', 'fakeinbox.com'
       )
  ) THEN
    v_motifs := v_motifs || 'adresse e-mail jetable'::text;
  END IF;

  IF p_telephone IS NOT NULL AND p_email IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.contact_messages c
    WHERE c.telephone = p_telephone
      AND c.id IS DISTINCT FROM p_id
      AND c.email IS NOT NULL
      AND lower(c.email) <> lower(p_email)
      AND c.cree_le <  COALESCE(p_le, now())
      AND c.cree_le >= COALESCE(p_le, now()) - INTERVAL '30 days'
  ) THEN
    v_motifs := v_motifs || 'même téléphone avec une autre adresse e-mail'::text;
  END IF;

  RETURN NULLIF(array_to_string(v_motifs, ' ; '), '');
END;
$$;

REVOKE EXECUTE ON FUNCTION private.motif_contact_indesirable(UUID, TEXT, TEXT, JSONB, TIMESTAMPTZ) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION private.motif_contact_indesirable(UUID, TEXT, TEXT, JSONB, TIMESTAMPTZ) TO anon, authenticated;


-- Contrôle des messages de contact : celui de 20261016000000 (format, longueur, limites d'envoi par
-- IP, e-mail et global), plus la limite par téléphone et la mise de côté des indésirables.
CREATE OR REPLACE FUNCTION private.valider_contact_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_catalog
AS $$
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
  PERFORM private.verifier_limite_envois('contact', 'tel:' || regexp_replace(NEW.telephone, '\D', '', 'g'), 3, INTERVAL '24 hours');
  PERFORM private.verifier_limite_envois('contact', 'global', 30, INTERVAL '1 hour');

  -- Une visiteuse ne choisit pas : c'est la base qui décide (et un message n'arrive jamais « lu »).
  NEW.motif_indesirable := private.motif_contact_indesirable(NEW.id, NEW.email, NEW.telephone, NEW.reponses, now());
  NEW.indesirable       := NEW.motif_indesirable IS NOT NULL;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION private.valider_contact_message() FROM PUBLIC;


-- Messages déjà reçus : mêmes règles, appliquées une fois (les messages remis dans la boîte par une
-- administratrice, s'il y en a, ne sont pas touchés : ils ont déjà un motif et indesirable = false).
UPDATE public.contact_messages c
SET indesirable = true, motif_indesirable = m.motif
FROM (
  SELECT id, private.motif_contact_indesirable(id, email, telephone, reponses, cree_le) AS motif
  FROM public.contact_messages
  WHERE NOT indesirable AND motif_indesirable IS NULL
) m
WHERE c.id = m.id AND m.motif IS NOT NULL;
