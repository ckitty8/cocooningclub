-- À lancer depuis la racine du dépôt, sur la base « t » du README (les trois setup de sécurité et les migrations
-- 20261015000000, 20261015000001 et 20261016000000). Le script pose lui-même les messages déjà reçus,
-- applique 20261201000000_messages_indesirables.sql (deux fois : rejouable) puis joue les scénarios.
\set ON_ERROR_STOP 0
\set VERBOSITY terse

-- Messages déjà en base avant la migration (copie anonymisée de la prod du 01/12).
TRUNCATE contact_messages;
INSERT INTO contact_messages (email, telephone, reponses, cree_le) VALUES
  ('maria@live.com', '0676664333', '{"Message":"Bonjour, super site !"}', '2026-11-03 10:21'),
  ('alexis.felten9718@probox.my.id', '0723926732', '{"Message":"Le planning est consultable ici : https://onpartage.online/fr/asso/lecocooningclub"}', '2026-11-11 03:45'),
  ('alexis.felten7504@probox.my.id', '0723926732', '{"Message":"Le planning est consultable ici : https://unpartage.online/fr/asso/lecocooningclub"}', '2026-11-12 08:33');

\set ON_ERROR_STOP 1
\i supabase/migrations/20261201000000_messages_indesirables.sql
\i supabase/migrations/20261201000000_messages_indesirables.sql
\set ON_ERROR_STOP 0

\echo '== 1. Messages déjà reçus (attendu : Maria gardée ; les deux Felten mis de côté, le 2e avec trois motifs)'
SELECT email, indesirable, motif_indesirable FROM contact_messages ORDER BY cree_le;

\echo '== 2. Message normal d''une visiteuse (attendu : f, NULL)'
BEGIN; SET LOCAL ROLE anon;
INSERT INTO contact_messages (email, telephone, reponses) VALUES ('lea@exemple.fr', '0611223344', '{"Message":"Bonjour, quand est le prochain atelier ? Écrivez-moi à lea@exemple.fr, merci ! 14h/16h ça me va."}');
RESET ROLE; SELECT indesirable, motif_indesirable FROM contact_messages WHERE email = 'lea@exemple.fr'; ROLLBACK;

\echo '== 3. Liens (attendu : 3 lignes t « contient un lien »)'
BEGIN; SET LOCAL ROLE anon;
INSERT INTO contact_messages (email, reponses) VALUES ('a1@exemple.fr', '{"Message":"voir http://x.fr"}');
INSERT INTO contact_messages (email, reponses) VALUES ('a2@exemple.fr', '{"Message":"voir www.arnaque.com"}');
INSERT INTO contact_messages (email, reponses) VALUES ('a3@exemple.fr', '{"Message":"planning : unpartage.online/fr/asso/club"}');
RESET ROLE; SELECT email, indesirable, motif_indesirable FROM contact_messages WHERE email LIKE 'a_@exemple.fr' ORDER BY email; ROLLBACK;

\echo '== 4. Adresse jetable (attendu : t « adresse e-mail jetable » deux fois)'
BEGIN; SET LOCAL ROLE anon;
INSERT INTO contact_messages (email, reponses) VALUES ('x@yopmail.com', '{"Message":"Bonjour"}');
INSERT INTO contact_messages (email, reponses) VALUES ('y@autre.my.id', '{"Message":"Bonjour"}');
RESET ROLE; SELECT email, indesirable, motif_indesirable FROM contact_messages WHERE email IN ('x@yopmail.com', 'y@autre.my.id') ORDER BY email; ROLLBACK;

\echo '== 5. Même téléphone que Maria avec une autre adresse (attendu : t) ; Maria qui réécrit (attendu : f)'
BEGIN; SET LOCAL ROLE anon;
INSERT INTO contact_messages (email, telephone, reponses) VALUES ('autre@exemple.fr', '0676664333', '{"Message":"Bonjour"}');
INSERT INTO contact_messages (email, telephone, reponses) VALUES ('MARIA@live.com', '0676664333', '{"Message":"Re-bonjour"}');
RESET ROLE; SELECT email, indesirable, motif_indesirable FROM contact_messages WHERE cree_le > now() - INTERVAL '1 minute' ORDER BY email; ROLLBACK;

\echo '== 6. Une visiteuse ne peut pas se déclarer « pas indésirable » (attendu : t)'
BEGIN; SET LOCAL ROLE anon;
INSERT INTO contact_messages (email, reponses, indesirable, motif_indesirable) VALUES ('b@exemple.fr', '{"Message":"https://x.fr"}', false, NULL);
RESET ROLE; SELECT indesirable FROM contact_messages WHERE email = 'b@exemple.fr'; ROLLBACK;

\echo '== 7. 4e message du même téléphone en 24 h (doit échouer au 4e : « Trop d''envois »)'
BEGIN; SET LOCAL ROLE anon;
INSERT INTO contact_messages (email, telephone, reponses) VALUES ('t1@exemple.fr', '06 99 88 77 66', '{"m":"1"}');
INSERT INTO contact_messages (email, telephone, reponses) VALUES ('t2@exemple.fr', '0699887766', '{"m":"2"}');
INSERT INTO contact_messages (email, telephone, reponses) VALUES ('t3@exemple.fr', '06.99.88.77.66', '{"m":"3"}');
INSERT INTO contact_messages (email, telephone, reponses) VALUES ('t4@exemple.fr', '0699887766', '{"m":"4"}'); ROLLBACK;

\echo '== 8. Une administratrice remet un message dans la boîte, la migration rejouée ne le reprend pas (attendu : f)'
BEGIN;
UPDATE contact_messages SET indesirable = false WHERE email = 'alexis.felten7504@probox.my.id';
\i supabase/migrations/20261201000000_messages_indesirables.sql
SELECT indesirable FROM contact_messages WHERE email = 'alexis.felten7504@probox.my.id'; ROLLBACK;
