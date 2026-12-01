export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      adhesions: {
        Row: {
          autorisation_image: boolean
          cotisation_recue_le: string | null
          cree_le: string
          date_naissance: string | null
          date_validation: string | null
          engagement_accepte_le: string | null
          formule_id: string
          id: string
          image_signee_le: string | null
          image_supports: string[]
          mode_reglement: string
          modifie_le: string
          montant: number
          numero: number
          statut: string
          utilisateur_id: string
          valable_jusqu_au: string | null
          whatsapp: boolean
        }
        Insert: {
          autorisation_image?: boolean
          cotisation_recue_le?: string | null
          cree_le?: string
          date_naissance?: string | null
          date_validation?: string | null
          engagement_accepte_le?: string | null
          formule_id: string
          id?: string
          image_signee_le?: string | null
          image_supports?: string[]
          mode_reglement?: string
          modifie_le?: string
          montant?: number
          numero?: number
          statut?: string
          utilisateur_id: string
          valable_jusqu_au?: string | null
          whatsapp?: boolean
        }
        Update: {
          autorisation_image?: boolean
          cotisation_recue_le?: string | null
          cree_le?: string
          date_naissance?: string | null
          date_validation?: string | null
          engagement_accepte_le?: string | null
          formule_id?: string
          id?: string
          image_signee_le?: string | null
          image_supports?: string[]
          mode_reglement?: string
          modifie_le?: string
          montant?: number
          numero?: number
          statut?: string
          utilisateur_id?: string
          valable_jusqu_au?: string | null
          whatsapp?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "adhesions_formule_id_fkey"
            columns: ["formule_id"]
            isOneToOne: false
            referencedRelation: "formules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adhesions_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      formules: {
        Row: {
          cree_le: string
          couleur: string
          description: string | null
          duree_mois: number
          est_active: boolean
          id: string
          lien_helloasso: string | null
          modes_reglement: string[]
          modifie_le: string
          nom: string
          ordre: number
          prix: number
          rythme: string | null
          prix_barre: number | null
          mise_en_avant: boolean
          activites: Json
          compris: string[]
        }
        Insert: {
          cree_le?: string
          couleur?: string
          description?: string | null
          duree_mois?: number
          est_active?: boolean
          id?: string
          lien_helloasso?: string | null
          modes_reglement?: string[]
          modifie_le?: string
          nom: string
          ordre?: number
          prix: number
          rythme?: string | null
          prix_barre?: number | null
          mise_en_avant?: boolean
          activites?: Json
          compris?: string[]
        }
        Update: {
          cree_le?: string
          couleur?: string
          description?: string | null
          duree_mois?: number
          est_active?: boolean
          id?: string
          lien_helloasso?: string | null
          modes_reglement?: string[]
          modifie_le?: string
          nom?: string
          ordre?: number
          prix?: number
          rythme?: string | null
          prix_barre?: number | null
          mise_en_avant?: boolean
          activites?: Json
          compris?: string[]
        }
        Relationships: []
      }
      bon_a_savoir: {
        Row: {
          id: string
          question: string
          reponse: string
          est_publiee: boolean
          ordre: number
          cree_le: string
          modifie_le: string
        }
        Insert: {
          id?: string
          question: string
          reponse?: string
          est_publiee?: boolean
          ordre?: number
          cree_le?: string
          modifie_le?: string
        }
        Update: {
          id?: string
          question?: string
          reponse?: string
          est_publiee?: boolean
          ordre?: number
          cree_le?: string
          modifie_le?: string
        }
        Relationships: []
      }
      envies_ateliers: {
        Row: {
          id: string
          cree_le: string
          modifie_le: string
          prenom: string
          nom: string | null
          contact: string | null
          espace: string | null
          idee: string
          details: string | null
          souhait: string | null
          materiel: string | null
          budget: string | null
          jours: string[]
          plages: string[]
          groupe_id: string | null
          consentement_le: string | null
          statut: string
        }
        Insert: {
          id?: string
          cree_le?: string
          modifie_le?: string
          prenom: string
          nom?: string | null
          contact?: string | null
          espace?: string | null
          idee: string
          details?: string | null
          souhait?: string | null
          materiel?: string | null
          budget?: string | null
          jours?: string[]
          plages?: string[]
          groupe_id?: string | null
          consentement_le?: string | null
          statut?: string
        }
        Update: {
          id?: string
          cree_le?: string
          modifie_le?: string
          prenom?: string
          nom?: string | null
          contact?: string | null
          espace?: string | null
          idee?: string
          details?: string | null
          souhait?: string | null
          materiel?: string | null
          budget?: string | null
          jours?: string[]
          plages?: string[]
          groupe_id?: string | null
          consentement_le?: string | null
          statut?: string
        }
        Relationships: []
      }
      parametres_affichage_ateliers: {
        Row: {
          id: boolean
          accueil: string[] | null
          calendrier: string[] | null
          modifie_le: string
        }
        Insert: {
          id?: boolean
          accueil?: string[] | null
          calendrier?: string[] | null
          modifie_le?: string
        }
        Update: {
          id?: boolean
          accueil?: string[] | null
          calendrier?: string[] | null
          modifie_le?: string
        }
        Relationships: []
      }
      parametres_envies: {
        Row: {
          id: boolean
          plafond_materiel: number | null
          modifie_le: string
        }
        Insert: {
          id?: boolean
          plafond_materiel?: number | null
          modifie_le?: string
        }
        Update: {
          id?: boolean
          plafond_materiel?: number | null
          modifie_le?: string
        }
        Relationships: []
      }
      formule_espaces: {
        Row: {
          espace_id: string
          formule_id: string
        }
        Insert: {
          espace_id: string
          formule_id: string
        }
        Update: {
          espace_id?: string
          formule_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "formule_espaces_espace_id_fkey"
            columns: ["espace_id"]
            isOneToOne: false
            referencedRelation: "espaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "formule_espaces_formule_id_fkey"
            columns: ["formule_id"]
            isOneToOne: false
            referencedRelation: "formules"
            referencedColumns: ["id"]
          },
        ]
      }
      espaces: {
        Row: {
          cree_le: string
          description: string | null
          id: string
          nom: string
          ordre_affichage: number
          slug: string
          url_icone: string | null
        }
        Insert: {
          cree_le?: string
          description?: string | null
          id?: string
          nom: string
          ordre_affichage?: number
          slug: string
          url_icone?: string | null
        }
        Update: {
          cree_le?: string
          description?: string | null
          id?: string
          nom?: string
          ordre_affichage?: number
          slug?: string
          url_icone?: string | null
        }
        Relationships: []
      }
      ateliers: {
        Row: {
          adresse: string | null
          espace_id: string
          cree_le: string
          date_atelier: string
          date_fin_inscription: string | null
          description: string | null
          description_courte: string | null
          duree: string
          formateur_id: string | null
          heure_debut: string
          heure_fin: string | null
          id: string
          lien_paypal: string | null
          lieu: string | null
          matin: string | null
          apres_midi: string | null
          creneaux_proposes: string[] | null
          modele_id: string | null
          modifie_le: string
          niveau: Database["public"]["Enums"]["niveau_atelier"]
          places_disponibles: number | null
          places_max: number | null
          recurrence: Database["public"]["Enums"]["type_recurrence"] | null
          statut: Database["public"]["Enums"]["statut_atelier"]
          tarif_admin: number | null
          tarif_affichage: string | null
          tarif_adherent: number | null
          tarif_standard: number
          titre: string
          url_image: string | null
        }
        Insert: {
          adresse?: string | null
          espace_id: string
          cree_le?: string
          date_atelier: string
          date_fin_inscription?: string | null
          description?: string | null
          description_courte?: string | null
          duree?: string
          formateur_id?: string | null
          heure_debut: string
          heure_fin?: string | null
          id?: string
          lien_paypal?: string | null
          lieu?: string | null
          matin?: string | null
          apres_midi?: string | null
          creneaux_proposes?: string[] | null
          modele_id?: string | null
          modifie_le?: string
          niveau?: Database["public"]["Enums"]["niveau_atelier"]
          places_disponibles?: number | null
          places_max?: number | null
          recurrence?: Database["public"]["Enums"]["type_recurrence"] | null
          statut?: Database["public"]["Enums"]["statut_atelier"]
          tarif_admin?: number | null
          tarif_affichage?: string | null
          tarif_adherent?: number | null
          tarif_standard?: number
          titre: string
          url_image?: string | null
        }
        Update: {
          adresse?: string | null
          espace_id?: string
          cree_le?: string
          date_atelier?: string
          date_fin_inscription?: string | null
          description?: string | null
          description_courte?: string | null
          duree?: string
          formateur_id?: string | null
          heure_debut?: string
          heure_fin?: string | null
          id?: string
          lien_paypal?: string | null
          lieu?: string | null
          matin?: string | null
          apres_midi?: string | null
          creneaux_proposes?: string[] | null
          modele_id?: string | null
          modifie_le?: string
          niveau?: Database["public"]["Enums"]["niveau_atelier"]
          places_disponibles?: number | null
          places_max?: number | null
          recurrence?: Database["public"]["Enums"]["type_recurrence"] | null
          statut?: Database["public"]["Enums"]["statut_atelier"]
          tarif_admin?: number | null
          tarif_affichage?: string | null
          tarif_adherent?: number | null
          tarif_standard?: number
          titre?: string
          url_image?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ateliers_espace_id_fkey"
            columns: ["espace_id"]
            isOneToOne: false
            referencedRelation: "espaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ateliers_formateur_id_fkey"
            columns: ["formateur_id"]
            isOneToOne: false
            referencedRelation: "formateurs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ateliers_modele_id_fkey"
            columns: ["modele_id"]
            isOneToOne: false
            referencedRelation: "ateliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ateliers_modele_id_fkey"
            columns: ["modele_id"]
            isOneToOne: false
            referencedRelation: "vue_prochains_ateliers"
            referencedColumns: ["id"]
          },
        ]
      }
      avis: {
        Row: {
          commentaire: string | null
          cree_le: string
          id: string
          inscription_id: string | null
          mis_en_avant: boolean
          moderation: Database["public"]["Enums"]["statut_moderation"]
          modere_le: string | null
          nom_auteur: string | null
          note: number
          utilisateur_id: string | null
        }
        Insert: {
          commentaire?: string | null
          cree_le?: string
          id?: string
          inscription_id?: string | null
          mis_en_avant?: boolean
          moderation?: Database["public"]["Enums"]["statut_moderation"]
          modere_le?: string | null
          nom_auteur?: string | null
          note: number
          utilisateur_id?: string | null
        }
        Update: {
          commentaire?: string | null
          cree_le?: string
          id?: string
          inscription_id?: string | null
          mis_en_avant?: boolean
          moderation?: Database["public"]["Enums"]["statut_moderation"]
          modere_le?: string | null
          nom_auteur?: string | null
          note?: number
          utilisateur_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "avis_inscription_id_fkey"
            columns: ["inscription_id"]
            isOneToOne: false
            referencedRelation: "inscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avis_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          cree_le: string
          email: string | null
          id: string
          indesirable: boolean
          lu: boolean
          motif_indesirable: string | null
          reponses: Json | null
          telephone: string | null
        }
        Insert: {
          cree_le?: string
          email?: string | null
          id?: string
          indesirable?: boolean
          lu?: boolean
          motif_indesirable?: string | null
          reponses?: Json | null
          telephone?: string | null
        }
        Update: {
          cree_le?: string
          email?: string | null
          id?: string
          indesirable?: boolean
          lu?: boolean
          motif_indesirable?: string | null
          reponses?: Json | null
          telephone?: string | null
        }
        Relationships: []
      }
      disponibilites: {
        Row: {
          cree_le: string
          heure_debut: string
          heure_fin: string
          id: string
          jour_semaine: number
          utilisateur_id: string
        }
        Insert: {
          cree_le?: string
          heure_debut: string
          heure_fin: string
          id?: string
          jour_semaine: number
          utilisateur_id: string
        }
        Update: {
          cree_le?: string
          heure_debut?: string
          heure_fin?: string
          id?: string
          jour_semaine?: number
          utilisateur_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "disponibilites_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          acces: Database["public"]["Enums"]["acces_document"]
          created_at: string
          description: string | null
          fichier_chemin: string | null
          fichier_url: string | null
          id: string
          lien_externe: string | null
          modifie_le: string
          titre: string
          type: Database["public"]["Enums"]["type_document"]
          url_image: string | null
        }
        Insert: {
          acces?: Database["public"]["Enums"]["acces_document"]
          created_at?: string
          description?: string | null
          fichier_chemin?: string | null
          fichier_url?: string | null
          id?: string
          lien_externe?: string | null
          modifie_le?: string
          titre: string
          type?: Database["public"]["Enums"]["type_document"]
          url_image?: string | null
        }
        Update: {
          acces?: Database["public"]["Enums"]["acces_document"]
          created_at?: string
          description?: string | null
          fichier_chemin?: string | null
          fichier_url?: string | null
          id?: string
          lien_externe?: string | null
          modifie_le?: string
          titre?: string
          type?: Database["public"]["Enums"]["type_document"]
          url_image?: string | null
        }
        Relationships: []
      }
      form_fields: {
        Row: {
          cree_le: string
          deletable: boolean
          field_type: string
          formulaire_id: string
          id: string
          label: string
          obligatoire: boolean
          options: string[] | null
          position: number
        }
        Insert: {
          cree_le?: string
          deletable?: boolean
          field_type: string
          formulaire_id: string
          id?: string
          label: string
          obligatoire?: boolean
          options?: string[] | null
          position?: number
        }
        Update: {
          cree_le?: string
          deletable?: boolean
          field_type?: string
          formulaire_id?: string
          id?: string
          label?: string
          obligatoire?: boolean
          options?: string[] | null
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "form_fields_formulaire_id_fkey"
            columns: ["formulaire_id"]
            isOneToOne: false
            referencedRelation: "formulaires"
            referencedColumns: ["id"]
          },
        ]
      }
      formateurs: {
        Row: {
          bio: string | null
          cree_le: string
          email: string | null
          est_actif: boolean
          est_externe: boolean
          id: string
          modifie_le: string
          nom: string
          prenom: string
          specialites: string | null
          telephone: string | null
          url_photo: string | null
          utilisateur_id: string | null
        }
        Insert: {
          bio?: string | null
          cree_le?: string
          email?: string | null
          est_actif?: boolean
          est_externe?: boolean
          id?: string
          modifie_le?: string
          nom: string
          prenom: string
          specialites?: string | null
          telephone?: string | null
          url_photo?: string | null
          utilisateur_id?: string | null
        }
        Update: {
          bio?: string | null
          cree_le?: string
          email?: string | null
          est_actif?: boolean
          est_externe?: boolean
          id?: string
          modifie_le?: string
          nom?: string
          prenom?: string
          specialites?: string | null
          telephone?: string | null
          url_photo?: string | null
          utilisateur_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "formateurs_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: true
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      formulaires: {
        Row: {
          cree_le: string
          description: string | null
          est_actif: boolean
          id: string
          modifie_le: string
          nom: string
        }
        Insert: {
          cree_le?: string
          description?: string | null
          est_actif?: boolean
          id?: string
          modifie_le?: string
          nom: string
        }
        Update: {
          cree_le?: string
          description?: string | null
          est_actif?: boolean
          id?: string
          modifie_le?: string
          nom?: string
        }
        Relationships: []
      }
      idee_reactions: {
        Row: {
          cree_le: string
          id: string
          idee_id: string
          reaction: Database["public"]["Enums"]["reaction_idee"]
          utilisateur_id: string
        }
        Insert: {
          cree_le?: string
          id?: string
          idee_id: string
          reaction: Database["public"]["Enums"]["reaction_idee"]
          utilisateur_id: string
        }
        Update: {
          cree_le?: string
          id?: string
          idee_id?: string
          reaction?: Database["public"]["Enums"]["reaction_idee"]
          utilisateur_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "idee_reactions_idee_id_fkey"
            columns: ["idee_id"]
            isOneToOne: false
            referencedRelation: "idees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "idee_reactions_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      idees: {
        Row: {
          categorie: Database["public"]["Enums"]["categorie_idee"]
          cree_le: string
          description: string | null
          id: string
          modifie_le: string
          titre: string
          utilisateur_id: string
        }
        Insert: {
          categorie?: Database["public"]["Enums"]["categorie_idee"]
          cree_le?: string
          description?: string | null
          id?: string
          modifie_le?: string
          titre: string
          utilisateur_id: string
        }
        Update: {
          categorie?: Database["public"]["Enums"]["categorie_idee"]
          cree_le?: string
          description?: string | null
          id?: string
          modifie_le?: string
          titre?: string
          utilisateur_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "idees_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      indisponibilites: {
        Row: {
          cree_le: string
          date_debut: string
          date_fin: string
          id: string
          motif: string | null
          utilisateur_id: string
        }
        Insert: {
          cree_le?: string
          date_debut: string
          date_fin: string
          id?: string
          motif?: string | null
          utilisateur_id: string
        }
        Update: {
          cree_le?: string
          date_debut?: string
          date_fin?: string
          id?: string
          motif?: string | null
          utilisateur_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "indisponibilites_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      inscriptions: {
        Row: {
          creneau: string | null
          instagram: string | null
          accord_whatsapp: boolean | null
          autorisation_image: boolean | null
          consentements_le: string | null
          annule_le: string | null
          atelier_id: string
          date_naissance: string | null
          email_invite: string | null
          id: string
          inscrit_le: string
          nom_invite: string | null
          prenom_invite: string | null
          present: boolean
          statut: Database["public"]["Enums"]["statut_inscription"]
          statut_paiement: Database["public"]["Enums"]["statut_paiement"]
          telephone_invite: string | null
          utilisateur_id: string | null
        }
        Insert: {
          creneau?: string | null
          instagram?: string | null
          accord_whatsapp?: boolean | null
          autorisation_image?: boolean | null
          consentements_le?: string | null
          annule_le?: string | null
          atelier_id: string
          date_naissance?: string | null
          email_invite?: string | null
          id?: string
          inscrit_le?: string
          nom_invite?: string | null
          prenom_invite?: string | null
          present?: boolean
          statut?: Database["public"]["Enums"]["statut_inscription"]
          statut_paiement?: Database["public"]["Enums"]["statut_paiement"]
          telephone_invite?: string | null
          utilisateur_id?: string | null
        }
        Update: {
          creneau?: string | null
          instagram?: string | null
          accord_whatsapp?: boolean | null
          autorisation_image?: boolean | null
          consentements_le?: string | null
          annule_le?: string | null
          atelier_id?: string
          date_naissance?: string | null
          email_invite?: string | null
          id?: string
          inscrit_le?: string
          nom_invite?: string | null
          prenom_invite?: string | null
          present?: boolean
          statut?: Database["public"]["Enums"]["statut_inscription"]
          statut_paiement?: Database["public"]["Enums"]["statut_paiement"]
          telephone_invite?: string | null
          utilisateur_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inscriptions_atelier_id_fkey"
            columns: ["atelier_id"]
            isOneToOne: false
            referencedRelation: "ateliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inscriptions_atelier_id_fkey"
            columns: ["atelier_id"]
            isOneToOne: false
            referencedRelation: "vue_prochains_ateliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inscriptions_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      pre_inscriptions_secours: {
        Row: {
          creneau: string | null
          instagram: string | null
          accord_whatsapp: boolean | null
          droit_image: boolean | null
          prenom: string | null
          atelier_id: string | null
          atelier_titre: string | null
          cree_le: string
          date_naissance: string | null
          email: string | null
          erreur: string | null
          id: string
          nom: string
          telephone: string | null
          utilisateur_id: string | null
        }
        Insert: {
          creneau?: string | null
          instagram?: string | null
          accord_whatsapp?: boolean | null
          droit_image?: boolean | null
          prenom?: string | null
          atelier_id?: string | null
          atelier_titre?: string | null
          cree_le?: string
          date_naissance?: string | null
          email?: string | null
          erreur?: string | null
          id?: string
          nom?: string
          telephone?: string | null
          utilisateur_id?: string | null
        }
        Update: {
          creneau?: string | null
          instagram?: string | null
          accord_whatsapp?: boolean | null
          droit_image?: boolean | null
          prenom?: string | null
          atelier_id?: string | null
          atelier_titre?: string | null
          cree_le?: string
          date_naissance?: string | null
          email?: string | null
          erreur?: string | null
          id?: string
          nom?: string
          telephone?: string | null
          utilisateur_id?: string | null
        }
        Relationships: []
      }
      jours_feries: {
        Row: {
          annee: number
          date: string
          id: string
          nom: string
        }
        Insert: {
          annee: number
          date: string
          id?: string
          nom: string
        }
        Update: {
          annee?: number
          date?: string
          id?: string
          nom?: string
        }
        Relationships: []
      }
      logs: {
        Row: {
          action: string
          adresse_ip: string | null
          details: Json | null
          enregistrement_cible_id: string | null
          horodatage: string
          id: string
          table_cible: string | null
          user_agent: string | null
          utilisateur_id: string | null
        }
        Insert: {
          action: string
          adresse_ip?: string | null
          details?: Json | null
          enregistrement_cible_id?: string | null
          horodatage?: string
          id?: string
          table_cible?: string | null
          user_agent?: string | null
          utilisateur_id?: string | null
        }
        Update: {
          action?: string
          adresse_ip?: string | null
          details?: Json | null
          enregistrement_cible_id?: string | null
          horodatage?: string
          id?: string
          table_cible?: string | null
          user_agent?: string | null
          utilisateur_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "logs_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      modeles_message: {
        Row: {
          canal: string
          contenu: string
          cree_le: string | null
          id: string
          nom: string
          sujet: string | null
        }
        Insert: {
          canal: string
          contenu: string
          cree_le?: string | null
          id?: string
          nom: string
          sujet?: string | null
        }
        Update: {
          canal?: string
          contenu?: string
          cree_le?: string | null
          id?: string
          nom?: string
          sujet?: string | null
        }
        Relationships: []
      }
      parametres_messages: {
        Row: {
          cle: string
          description: string | null
          id: string
          libelle: string
          modifie_le: string
          modifie_par: string | null
          valeur: string
        }
        Insert: {
          cle: string
          description?: string | null
          id?: string
          libelle: string
          modifie_le?: string
          modifie_par?: string | null
          valeur: string
        }
        Update: {
          cle?: string
          description?: string | null
          id?: string
          libelle?: string
          modifie_le?: string
          modifie_par?: string | null
          valeur?: string
        }
        Relationships: [
          {
            foreignKeyName: "parametres_messages_modifie_par_fkey"
            columns: ["modifie_par"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions_paypal: {
        Row: {
          devise: string
          donnees_brutes: Json | null
          email_payeur: string | null
          enregistre_le: string
          id: string
          inscription_id: string
          montant: number
          paypal_cree_le: string | null
          paypal_transaction_id: string
          statut: Database["public"]["Enums"]["statut_transaction_paypal"]
        }
        Insert: {
          devise?: string
          donnees_brutes?: Json | null
          email_payeur?: string | null
          enregistre_le?: string
          id?: string
          inscription_id: string
          montant: number
          paypal_cree_le?: string | null
          paypal_transaction_id: string
          statut?: Database["public"]["Enums"]["statut_transaction_paypal"]
        }
        Update: {
          devise?: string
          donnees_brutes?: Json | null
          email_payeur?: string | null
          enregistre_le?: string
          id?: string
          inscription_id?: string
          montant?: number
          paypal_cree_le?: string | null
          paypal_transaction_id?: string
          statut?: Database["public"]["Enums"]["statut_transaction_paypal"]
        }
        Relationships: [
          {
            foreignKeyName: "transactions_paypal_inscription_id_fkey"
            columns: ["inscription_id"]
            isOneToOne: true
            referencedRelation: "inscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      utilisateurs: {
        Row: {
          activite: string | null
          code_couleur_conges: string | null
          commune: string | null
          couleur_conges: string | null
          cree_le: string
          debut_abonnement: string | null
          email: string
          est_actif: boolean
          fin_abonnement: string | null
          hobby: string | null
          id: string
          modifie_le: string
          nom: string
          prenom: string
          role: Database["public"]["Enums"]["role_utilisateur"]
          telephone: string | null
          url_avatar: string | null
        }
        Insert: {
          activite?: string | null
          code_couleur_conges?: string | null
          commune?: string | null
          couleur_conges?: string | null
          cree_le?: string
          debut_abonnement?: string | null
          email: string
          est_actif?: boolean
          fin_abonnement?: string | null
          hobby?: string | null
          id?: string
          modifie_le?: string
          nom: string
          prenom: string
          role?: Database["public"]["Enums"]["role_utilisateur"]
          telephone?: string | null
          url_avatar?: string | null
        }
        Update: {
          activite?: string | null
          code_couleur_conges?: string | null
          commune?: string | null
          couleur_conges?: string | null
          cree_le?: string
          debut_abonnement?: string | null
          email?: string
          est_actif?: boolean
          fin_abonnement?: string | null
          hobby?: string | null
          id?: string
          modifie_le?: string
          nom?: string
          prenom?: string
          role?: Database["public"]["Enums"]["role_utilisateur"]
          telephone?: string | null
          url_avatar?: string | null
        }
        Relationships: []
      }
      vacances_scolaires: {
        Row: {
          annee_scolaire: string
          date_debut: string
          date_fin: string
          id: string
          nom: string
          zone: string
        }
        Insert: {
          annee_scolaire: string
          date_debut: string
          date_fin: string
          id?: string
          nom: string
          zone?: string
        }
        Update: {
          annee_scolaire?: string
          date_debut?: string
          date_fin?: string
          id?: string
          nom?: string
          zone?: string
        }
        Relationships: []
      }
      visites_site: {
        Row: {
          cree_le: string
          id: string
          page: string
          referrer: string | null
          user_agent: string | null
          visiteur_hash: string | null
        }
        Insert: {
          cree_le?: string
          id?: string
          page: string
          referrer?: string | null
          user_agent?: string | null
          visiteur_hash?: string | null
        }
        Update: {
          cree_le?: string
          id?: string
          page?: string
          referrer?: string | null
          user_agent?: string | null
          visiteur_hash?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      vue_autorisation_image: {
        Row: {
          adhesion_id: string | null
          autorisation_image: boolean | null
          image_signee_le: string | null
          image_supports: string[] | null
          image_valable_jusqu_au: string | null
          image_valide: boolean | null
          utilisateur_id: string | null
        }
        Relationships: []
      }
      vue_logs: {
        Row: {
          action: string | null
          adresse_ip: string | null
          auteur: string | null
          auteur_code_couleur: string | null
          auteur_couleur: string | null
          auteur_email: string | null
          details: Json | null
          enregistrement_cible_id: string | null
          horodatage: string | null
          id: string | null
          table_cible: string | null
          user_agent: string | null
          utilisateur_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "logs_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "utilisateurs"
            referencedColumns: ["id"]
          },
        ]
      }
      vue_prochains_ateliers: {
        Row: {
          espace: string | null
          espace_slug: string | null
          date_atelier: string | null
          description: string | null
          description_courte: string | null
          duree: string | null
          formateur_nom: string | null
          formateur_photo: string | null
          formateur_prenom: string | null
          heure_debut: string | null
          id: string | null
          lieu: string | null
          niveau: Database["public"]["Enums"]["niveau_atelier"] | null
          places_disponibles: number | null
          places_max: number | null
          statut: Database["public"]["Enums"]["statut_atelier"] | null
          tarif_affichage: string | null
          tarif_standard: number | null
          titre: string | null
          url_image: string | null
        }
        Relationships: []
      }
      vue_suivi_inscriptions: {
        Row: {
          atelier_titre: string | null
          date_atelier: string | null
          date_naissance: string | null
          email: string | null
          inscrit_le: string | null
          montant: number | null
          nom: string | null
          paypal_transaction_id: string | null
          prenom: string | null
          present: boolean | null
          role: Database["public"]["Enums"]["role_utilisateur"] | null
          statut_inscription:
            | Database["public"]["Enums"]["statut_inscription"]
            | null
          statut_paiement: Database["public"]["Enums"]["statut_paiement"] | null
          statut_paypal:
            | Database["public"]["Enums"]["statut_transaction_paypal"]
            | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_dispo_le: { Args: { p_date: string }; Returns: boolean }
      depublier_ateliers_passes: { Args: never; Returns: number }
      expirer_adhesions: { Args: never; Returns: number }
      is_admin: { Args: never; Returns: boolean }
      supprimer_membre: { Args: { p_id: string }; Returns: undefined }
      valider_sans_paiement: { Args: { p_inscription: string; p_motif: string }; Returns: undefined }
      valider_adhesion: {
        Args: { p_id: string; p_mode: string; p_recue_le?: string | null; p_validation?: string | null }
        Returns: Database["public"]["Tables"]["adhesions"]["Row"]
      }
      temoignages_publics: {
        Args: { p_limite?: number }
        Returns: {
          atelier_titre: string | null
          auteur: string
          commentaire: string
          id: string
          note: number
        }[]
      }
    }
    Enums: {
      acces_document: "membres" | "tous" | "admins"
      categorie_idee:
        | "evolution_site"
        | "ateliers"
        | "anomalie_site"
        | "membres"
        | "communication"
        | "evenements"
        | "organisation"
        | "autre"
      niveau_atelier: "debutant" | "intermediaire" | "avance"
      reaction_idee: "valide" | "non_valide" | "a_discuter"
      role_utilisateur:
        | "administrateur"
        | "inscrit"
        | "membre"
      statut_atelier: "brouillon" | "publie" | "complet" | "annule" | "termine"
      statut_inscription: "en_attente" | "confirme" | "annule"
      statut_moderation: "en_attente" | "approuve" | "rejete"
      statut_paiement: "en_attente" | "paye" | "non_requis"
      statut_transaction_paypal:
        | "en_attente"
        | "complete"
        | "rembourse"
        | "echoue"
      type_document: "magazine" | "guide" | "lien_externe" | "interne" | "administratif" | "autre"
      type_recurrence: "hebdomadaire" | "bimensuel" | "mensuel"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      acces_document: ["membres", "tous", "admins"],
      categorie_idee: [
        "evolution_site",
        "ateliers",
        "anomalie_site",
        "membres",
        "communication",
        "evenements",
        "organisation",
        "autre",
      ],
      niveau_atelier: ["debutant", "intermediaire", "avance"],
      reaction_idee: ["valide", "non_valide", "a_discuter"],
      role_utilisateur: [
        "administrateur",
        "inscrit",
        "membre",
      ],
      statut_atelier: ["brouillon", "publie", "complet", "annule", "termine"],
      statut_inscription: ["en_attente", "confirme", "annule"],
      statut_moderation: ["en_attente", "approuve", "rejete"],
      statut_paiement: ["en_attente", "paye", "non_requis"],
      statut_transaction_paypal: [
        "en_attente",
        "complete",
        "rembourse",
        "echoue",
      ],
      type_document: ["magazine", "guide", "lien_externe", "interne", "administratif", "autre"],
      type_recurrence: ["hebdomadaire", "bimensuel", "mensuel"],
    },
  },
} as const
