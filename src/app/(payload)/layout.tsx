/* Fichier fourni par Payload : interface d'administration */
import config from '@payload-config'
import '@payloadcms/next/css'
import type { ServerFunctionClient } from 'payload'
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import React from 'react'
import './admin-theme.css'

import { importMap } from './admin/importMap.js'

type Args = { children: React.ReactNode }

// Mêmes polices que le site
const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], display: 'swap' })
const sans = Inter({ subsets: ['latin'], display: 'swap' })
const polices = `:root{--police-serif:${serif.style.fontFamily};--police-sans:${sans.style.fontFamily}}`

const serverFunction: ServerFunctionClient = async function (args) {
  'use server'
  return handleServerFunctions({ ...args, config, importMap })
}

const Layout = ({ children }: Args) => (
  <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
    <style>{polices}</style>
    {children}
  </RootLayout>
)

export default Layout
