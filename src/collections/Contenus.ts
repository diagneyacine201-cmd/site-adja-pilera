import type { CollectionConfig } from 'payload'
import { connecte, public_ } from './acces'

const droits = { read: public_, create: connecte, update: connecte, delete: connecte }

export const Temoignages: CollectionConfig = {
  slug: 'temoignages',
  labels: { singular: 'Témoignage', plural: 'Témoignages' },
  admin: { useAsTitle: 'auteur', defaultColumns: ['auteur', 'publie', 'ordre'], group: 'Site',
    description: 'Publier seulement avec l\'autorisation écrite de la cliente.' },
  defaultSort: 'ordre',
  access: droits,
  fields: [
    { name: 'texte', type: 'textarea', label: 'Témoignage', required: true },
    { name: 'auteur', type: 'text', label: 'Auteure', required: true, admin: { description: 'Ex. : Awa D. — Entrepreneure' } },
    { type: 'row', fields: [{ name: 'publie', type: 'checkbox', defaultValue: true, label: 'Publié' }, { name: 'ordre', type: 'number', label: 'Ordre d’affichage', defaultValue: 0 }] },
  ],
}

export const Episodes: CollectionConfig = {
  slug: 'episodes',
  labels: { singular: 'Épisode du podcast', plural: 'Podcast' },
  admin: { useAsTitle: 'titre', defaultColumns: ['numero', 'titre', 'duree'], group: 'Site' },
  defaultSort: '-numero',
  access: droits,
  fields: [
    { type: 'row', fields: [
      { name: 'numero', type: 'number', label: 'Numéro', required: true },
      { name: 'titre', type: 'text', label: 'Titre', required: true },
      { name: 'duree', type: 'text', label: 'Durée', admin: { description: 'Ex. : 24 min' } },
    ] },
    { name: 'url', type: 'text', label: 'Lien YouTube', required: true },
    { name: 'miniature', type: 'upload', relationTo: 'media', label: 'Miniature de la vidéo' },
  ],
}

export const Actualites: CollectionConfig = {
  slug: 'actualites',
  labels: { singular: 'Actualité', plural: 'Actualités' },
  admin: { useAsTitle: 'titre', defaultColumns: ['titre', 'date', 'publie'], group: 'Site' },
  defaultSort: '-date',
  access: droits,
  fields: [
    { name: 'titre', type: 'text', label: 'Titre', required: true },
    { name: 'slug', type: 'text', label: 'Adresse de la page', required: true, unique: true, admin: { position: 'sidebar', description: 'Adresse de l\'article : /actualites/<slug>' } },
    { name: 'date', type: 'date', label: 'Date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar' } },
    { name: 'categorie', type: 'text', label: 'Catégorie' },
    { name: 'publie', type: 'checkbox', defaultValue: true, label: 'Publié', admin: { position: 'sidebar' } },
    { name: 'visuel', type: 'upload', relationTo: 'media', label: 'Image de l’article' },
    { name: 'resume', type: 'textarea', label: 'Résumé (partage et référencement)' },
    { name: 'contenu', type: 'richText', label: 'Contenu' },
  ],
}

export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Message', plural: 'Messages reçus' },
  admin: { useAsTitle: 'objet', defaultColumns: ['objet', 'prenom', 'email', 'createdAt', 'traite'], group: 'Réservations' },
  defaultSort: '-createdAt',
  access: { read: connecte, create: connecte, update: connecte, delete: connecte },
  fields: [
    { type: 'row', fields: [{ name: 'nom', type: 'text', label: 'Nom', required: true }, { name: 'prenom', type: 'text', label: 'Prénom', required: true }] },
    { name: 'email', type: 'email', label: 'E-mail', required: true },
    { name: 'objet', type: 'text', label: 'Objet', required: true },
    { name: 'message', type: 'textarea', label: 'Message', required: true },
    { name: 'traite', type: 'checkbox', label: 'Traité', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}
