// Messages de contact indésirables (01/12, migration 20261201000000_messages_indesirables.sql).
// La base met de côté les messages de robots (lien, adresse jetable, téléphone réutilisé avec une autre
// adresse) au lieu de les refuser : Admin → Formulaire de contact les range dans « Indésirables ».
// Avant la migration, la colonne `indesirable` n'existe pas : tous les messages restent dans la boîte.

export interface MessageTrie {
  lu: boolean;
  indesirable?: boolean | null;
  motif_indesirable?: string | null;
}

export const estIndesirable = (m: MessageTrie): boolean => m.indesirable === true;

/** Sépare les messages de la boîte et les indésirables, en gardant l'ordre reçu. */
export const separerMessages = <T extends MessageTrie>(messages: T[]): { boite: T[]; indesirables: T[] } => ({
  boite: messages.filter(m => !estIndesirable(m)),
  indesirables: messages.filter(estIndesirable),
});

/** Messages non lus de la boîte (les indésirables ne sont pas comptés). */
export const nonLus = (messages: MessageTrie[]): number => messages.filter(m => !m.lu && !estIndesirable(m)).length;

/** Motifs posés par la base (« contient un lien ; adresse e-mail jetable »), un par élément. */
export const motifsIndesirable = (m: MessageTrie): string[] =>
  (m.motif_indesirable ?? "").split(";").map(s => s.trim()).filter(Boolean);
