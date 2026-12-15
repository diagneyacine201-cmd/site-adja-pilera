import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_reservations_statut" AS ENUM('attente', 'confirmee', 'expiree', 'annulee', 'realisee');
  CREATE TYPE "public"."enum_reservations_moyen_paiement" AS ENUM('wave', 'carte');
  CREATE TYPE "public"."enum_prestations_groupe" AS ENUM('coaching', 'soin');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editrice');
  CREATE TYPE "public"."enum_reglages_jours_fermes" AS ENUM('1', '2', '3', '4', '5', '6', '0');
  CREATE TABLE "reservations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"statut" "enum_reservations_statut" DEFAULT 'attente' NOT NULL,
  	"prestation_id" integer NOT NULL,
  	"boutique_id" integer NOT NULL,
  	"date" varchar NOT NULL,
  	"heure" varchar NOT NULL,
  	"duree_min" numeric NOT NULL,
  	"nom" varchar NOT NULL,
  	"prenom" varchar NOT NULL,
  	"telephone" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"moyen_paiement" "enum_reservations_moyen_paiement",
  	"montant_total" numeric,
  	"acompte" numeric,
  	"transaction" varchar,
  	"jeton" varchar,
  	"expire_le" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "prestations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"groupe" "enum_prestations_groupe" DEFAULT 'coaching' NOT NULL,
  	"description" varchar,
  	"duree_min" numeric NOT NULL,
  	"prix" numeric,
  	"ordre" numeric DEFAULT 0,
  	"actif" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "boutiques" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"zone" varchar NOT NULL,
  	"adresse" varchar NOT NULL,
  	"horaires" varchar NOT NULL,
  	"ouverture" numeric NOT NULL,
  	"fermeture" numeric NOT NULL,
  	"telephone" varchar,
  	"lien_carte" varchar,
  	"photo_id" integer,
  	"ordre" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "indisponibilites" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"libelle" varchar NOT NULL,
  	"du" timestamp(3) with time zone NOT NULL,
  	"au" timestamp(3) with time zone NOT NULL,
  	"boutique_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "messages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"prenom" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"objet" varchar NOT NULL,
  	"message" varchar NOT NULL,
  	"traite" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "temoignages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"texte" varchar NOT NULL,
  	"auteur" varchar NOT NULL,
  	"publie" boolean DEFAULT true,
  	"ordre" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "episodes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"numero" numeric NOT NULL,
  	"titre" varchar NOT NULL,
  	"duree" varchar,
  	"url" varchar NOT NULL,
  	"miniature_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "actualites" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titre" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"categorie" varchar,
  	"publie" boolean DEFAULT true,
  	"visuel_id" integer,
  	"resume" varchar,
  	"contenu" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_mobile_url" varchar,
  	"sizes_mobile_width" numeric,
  	"sizes_mobile_height" numeric,
  	"sizes_mobile_mime_type" varchar,
  	"sizes_mobile_filesize" numeric,
  	"sizes_mobile_filename" varchar,
  	"sizes_ordinateur_url" varchar,
  	"sizes_ordinateur_width" numeric,
  	"sizes_ordinateur_height" numeric,
  	"sizes_ordinateur_mime_type" varchar,
  	"sizes_ordinateur_filesize" numeric,
  	"sizes_ordinateur_filename" varchar
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar,
  	"role" "enum_users_role" DEFAULT 'editrice' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"reservations_id" integer,
  	"prestations_id" integer,
  	"boutiques_id" integer,
  	"indisponibilites_id" integer,
  	"messages_id" integer,
  	"temoignages_id" integer,
  	"episodes_id" integer,
  	"actualites_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "reglages_biographie" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texte" varchar NOT NULL
  );
  
  CREATE TABLE "reglages_diplomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"intitule" varchar NOT NULL
  );
  
  CREATE TABLE "reglages_expertises_themes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"libelle" varchar NOT NULL
  );
  
  CREATE TABLE "reglages_expertises" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titre" varchar NOT NULL
  );
  
  CREATE TABLE "reglages_logos_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"logo_id" integer NOT NULL,
  	"nom" varchar NOT NULL
  );
  
  CREATE TABLE "reglages_jours_fermes" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_reglages_jours_fermes",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "reglages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"prenom" varchar DEFAULT 'Adja' NOT NULL,
  	"nom_famille" varchar DEFAULT 'Pilera' NOT NULL,
  	"titre_pro" varchar DEFAULT '[Titre professionnel]',
  	"ville" varchar DEFAULT 'Dakar',
  	"accroche" varchar DEFAULT 'Coaching bien-être, skin coaching & personal branding',
  	"photo_accueil_id" integer,
  	"titre_apropos" varchar DEFAULT 'Révéler la femme que vous êtes, de l''intérieur à l''image',
  	"portrait_id" integer,
  	"email" varchar DEFAULT 'contact@exemple.sn',
  	"telephone" varchar DEFAULT '+221 [numéro]',
  	"whatsapp" varchar,
  	"instagram" varchar DEFAULT '@[compte]',
  	"youtube" varchar DEFAULT 'https://www.youtube.com/',
  	"texte_podcast" varchar DEFAULT '[Une phrase sur le podcast : les thèmes abordés et pour qui.]',
  	"heritage_url" varchar DEFAULT 'https://naturebeautyspa.com/services',
  	"acompte_pourcent" numeric DEFAULT 30,
  	"delai_min_heures" numeric DEFAULT 24,
  	"blocage_minutes" numeric DEFAULT 15,
  	"seances_max_par_jour" numeric DEFAULT 0,
  	"reservable_mois" numeric DEFAULT 3,
  	"conditions_annulation" varchar DEFAULT 'Contactez-nous au moins [XX h] avant le rendez-vous.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "reservations" ADD CONSTRAINT "reservations_prestation_id_prestations_id_fk" FOREIGN KEY ("prestation_id") REFERENCES "public"."prestations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reservations" ADD CONSTRAINT "reservations_boutique_id_boutiques_id_fk" FOREIGN KEY ("boutique_id") REFERENCES "public"."boutiques"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "boutiques" ADD CONSTRAINT "boutiques_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "indisponibilites" ADD CONSTRAINT "indisponibilites_boutique_id_boutiques_id_fk" FOREIGN KEY ("boutique_id") REFERENCES "public"."boutiques"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "episodes" ADD CONSTRAINT "episodes_miniature_id_media_id_fk" FOREIGN KEY ("miniature_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actualites" ADD CONSTRAINT "actualites_visuel_id_media_id_fk" FOREIGN KEY ("visuel_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reservations_fk" FOREIGN KEY ("reservations_id") REFERENCES "public"."reservations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_prestations_fk" FOREIGN KEY ("prestations_id") REFERENCES "public"."prestations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_boutiques_fk" FOREIGN KEY ("boutiques_id") REFERENCES "public"."boutiques"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_indisponibilites_fk" FOREIGN KEY ("indisponibilites_id") REFERENCES "public"."indisponibilites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_messages_fk" FOREIGN KEY ("messages_id") REFERENCES "public"."messages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_temoignages_fk" FOREIGN KEY ("temoignages_id") REFERENCES "public"."temoignages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_episodes_fk" FOREIGN KEY ("episodes_id") REFERENCES "public"."episodes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_actualites_fk" FOREIGN KEY ("actualites_id") REFERENCES "public"."actualites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_biographie" ADD CONSTRAINT "reglages_biographie_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_diplomes" ADD CONSTRAINT "reglages_diplomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_expertises_themes" ADD CONSTRAINT "reglages_expertises_themes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages_expertises"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_expertises" ADD CONSTRAINT "reglages_expertises_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_logos_references" ADD CONSTRAINT "reglages_logos_references_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reglages_logos_references" ADD CONSTRAINT "reglages_logos_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages_jours_fermes" ADD CONSTRAINT "reglages_jours_fermes_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reglages" ADD CONSTRAINT "reglages_photo_accueil_id_media_id_fk" FOREIGN KEY ("photo_accueil_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reglages" ADD CONSTRAINT "reglages_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "reservations_reference_idx" ON "reservations" USING btree ("reference");
  CREATE INDEX "reservations_prestation_idx" ON "reservations" USING btree ("prestation_id");
  CREATE INDEX "reservations_boutique_idx" ON "reservations" USING btree ("boutique_id");
  CREATE INDEX "reservations_date_idx" ON "reservations" USING btree ("date");
  CREATE INDEX "reservations_jeton_idx" ON "reservations" USING btree ("jeton");
  CREATE INDEX "reservations_updated_at_idx" ON "reservations" USING btree ("updated_at");
  CREATE INDEX "reservations_created_at_idx" ON "reservations" USING btree ("created_at");
  CREATE INDEX "prestations_updated_at_idx" ON "prestations" USING btree ("updated_at");
  CREATE INDEX "prestations_created_at_idx" ON "prestations" USING btree ("created_at");
  CREATE INDEX "boutiques_photo_idx" ON "boutiques" USING btree ("photo_id");
  CREATE INDEX "boutiques_updated_at_idx" ON "boutiques" USING btree ("updated_at");
  CREATE INDEX "boutiques_created_at_idx" ON "boutiques" USING btree ("created_at");
  CREATE INDEX "indisponibilites_boutique_idx" ON "indisponibilites" USING btree ("boutique_id");
  CREATE INDEX "indisponibilites_updated_at_idx" ON "indisponibilites" USING btree ("updated_at");
  CREATE INDEX "indisponibilites_created_at_idx" ON "indisponibilites" USING btree ("created_at");
  CREATE INDEX "messages_updated_at_idx" ON "messages" USING btree ("updated_at");
  CREATE INDEX "messages_created_at_idx" ON "messages" USING btree ("created_at");
  CREATE INDEX "temoignages_updated_at_idx" ON "temoignages" USING btree ("updated_at");
  CREATE INDEX "temoignages_created_at_idx" ON "temoignages" USING btree ("created_at");
  CREATE INDEX "episodes_miniature_idx" ON "episodes" USING btree ("miniature_id");
  CREATE INDEX "episodes_updated_at_idx" ON "episodes" USING btree ("updated_at");
  CREATE INDEX "episodes_created_at_idx" ON "episodes" USING btree ("created_at");
  CREATE UNIQUE INDEX "actualites_slug_idx" ON "actualites" USING btree ("slug");
  CREATE INDEX "actualites_visuel_idx" ON "actualites" USING btree ("visuel_id");
  CREATE INDEX "actualites_updated_at_idx" ON "actualites" USING btree ("updated_at");
  CREATE INDEX "actualites_created_at_idx" ON "actualites" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_mobile_sizes_mobile_filename_idx" ON "media" USING btree ("sizes_mobile_filename");
  CREATE INDEX "media_sizes_ordinateur_sizes_ordinateur_filename_idx" ON "media" USING btree ("sizes_ordinateur_filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_reservations_id_idx" ON "payload_locked_documents_rels" USING btree ("reservations_id");
  CREATE INDEX "payload_locked_documents_rels_prestations_id_idx" ON "payload_locked_documents_rels" USING btree ("prestations_id");
  CREATE INDEX "payload_locked_documents_rels_boutiques_id_idx" ON "payload_locked_documents_rels" USING btree ("boutiques_id");
  CREATE INDEX "payload_locked_documents_rels_indisponibilites_id_idx" ON "payload_locked_documents_rels" USING btree ("indisponibilites_id");
  CREATE INDEX "payload_locked_documents_rels_messages_id_idx" ON "payload_locked_documents_rels" USING btree ("messages_id");
  CREATE INDEX "payload_locked_documents_rels_temoignages_id_idx" ON "payload_locked_documents_rels" USING btree ("temoignages_id");
  CREATE INDEX "payload_locked_documents_rels_episodes_id_idx" ON "payload_locked_documents_rels" USING btree ("episodes_id");
  CREATE INDEX "payload_locked_documents_rels_actualites_id_idx" ON "payload_locked_documents_rels" USING btree ("actualites_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "reglages_biographie_order_idx" ON "reglages_biographie" USING btree ("_order");
  CREATE INDEX "reglages_biographie_parent_id_idx" ON "reglages_biographie" USING btree ("_parent_id");
  CREATE INDEX "reglages_diplomes_order_idx" ON "reglages_diplomes" USING btree ("_order");
  CREATE INDEX "reglages_diplomes_parent_id_idx" ON "reglages_diplomes" USING btree ("_parent_id");
  CREATE INDEX "reglages_expertises_themes_order_idx" ON "reglages_expertises_themes" USING btree ("_order");
  CREATE INDEX "reglages_expertises_themes_parent_id_idx" ON "reglages_expertises_themes" USING btree ("_parent_id");
  CREATE INDEX "reglages_expertises_order_idx" ON "reglages_expertises" USING btree ("_order");
  CREATE INDEX "reglages_expertises_parent_id_idx" ON "reglages_expertises" USING btree ("_parent_id");
  CREATE INDEX "reglages_logos_references_order_idx" ON "reglages_logos_references" USING btree ("_order");
  CREATE INDEX "reglages_logos_references_parent_id_idx" ON "reglages_logos_references" USING btree ("_parent_id");
  CREATE INDEX "reglages_logos_references_logo_idx" ON "reglages_logos_references" USING btree ("logo_id");
  CREATE INDEX "reglages_jours_fermes_order_idx" ON "reglages_jours_fermes" USING btree ("order");
  CREATE INDEX "reglages_jours_fermes_parent_idx" ON "reglages_jours_fermes" USING btree ("parent_id");
  CREATE INDEX "reglages_photo_accueil_idx" ON "reglages" USING btree ("photo_accueil_id");
  CREATE INDEX "reglages_portrait_idx" ON "reglages" USING btree ("portrait_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "reservations" CASCADE;
  DROP TABLE "prestations" CASCADE;
  DROP TABLE "boutiques" CASCADE;
  DROP TABLE "indisponibilites" CASCADE;
  DROP TABLE "messages" CASCADE;
  DROP TABLE "temoignages" CASCADE;
  DROP TABLE "episodes" CASCADE;
  DROP TABLE "actualites" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "reglages_biographie" CASCADE;
  DROP TABLE "reglages_diplomes" CASCADE;
  DROP TABLE "reglages_expertises_themes" CASCADE;
  DROP TABLE "reglages_expertises" CASCADE;
  DROP TABLE "reglages_logos_references" CASCADE;
  DROP TABLE "reglages_jours_fermes" CASCADE;
  DROP TABLE "reglages" CASCADE;
  DROP TYPE "public"."enum_reservations_statut";
  DROP TYPE "public"."enum_reservations_moyen_paiement";
  DROP TYPE "public"."enum_prestations_groupe";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_reglages_jours_fermes";`)
}
