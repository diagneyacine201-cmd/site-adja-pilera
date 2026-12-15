import type { Access } from 'payload'

/** Toute personne connectée à l'administration */
export const connecte: Access = ({ req }) => Boolean(req.user)
/** Seulement l'administrateur technique */
export const admin: Access = ({ req }) => req.user?.role === 'admin'
/** Lecture publique */
export const public_: Access = () => true
