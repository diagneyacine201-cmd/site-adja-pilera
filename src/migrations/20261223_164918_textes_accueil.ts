import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "reglages_etapes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titre" varchar NOT NULL,
  	"texte" varchar NOT NULL
  );
  
  ALTER TABLE "media" ADD COLUMN "_objectkey" varchar;
  ALTER TABLE "reglages" ADD COLUMN "texte_prestations" varchar DEFAULT 'Paiement en ligne à la réservation, par carte bancaire ou Wave.';
  ALTER TABLE "reglages" ADD COLUMN "heritage_titre" varchar DEFAULT 'L''Héritage PILERA';
  ALTER TABLE "reglages" ADD COLUMN "heritage_texte" varchar DEFAULT 'Les soins signature à découvrir chez Nature Beauty Spa';
  ALTER TABLE "reglages" ADD COLUMN "titre_temoignages" varchar DEFAULT 'Elles témoignent';
  ALTER TABLE "reglages" ADD COLUMN "texte_reserver" varchar DEFAULT 'Les dates indisponibles sont bloquées automatiquement. Aucun paiement après la séance.';
  ALTER TABLE "reglages" ADD COLUMN "texte_contact" varchar DEFAULT 'Une question, une demande particulière ? Remplissez le formulaire : votre message arrive directement sur l’e-mail professionnel de Madame Touré.';
  ALTER TABLE "reglages_etapes" ADD CONSTRAINT "reglages_etapes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reglages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "reglages_etapes_order_idx" ON "reglages_etapes" USING btree ("_order");
  CREATE INDEX "reglages_etapes_parent_id_idx" ON "reglages_etapes" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "reglages_etapes" CASCADE;
  ALTER TABLE "media" DROP COLUMN "_objectkey";
  ALTER TABLE "reglages" DROP COLUMN "texte_prestations";
  ALTER TABLE "reglages" DROP COLUMN "heritage_titre";
  ALTER TABLE "reglages" DROP COLUMN "heritage_texte";
  ALTER TABLE "reglages" DROP COLUMN "titre_temoignages";
  ALTER TABLE "reglages" DROP COLUMN "texte_reserver";
  ALTER TABLE "reglages" DROP COLUMN "texte_contact";`)
}
