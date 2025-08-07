'use client'
import React from 'react'
import { siteName } from '@/utils'
import { TabUnidadesOrganizacionales } from './ui/TabUnidadesOrganizacionales'

export default function OrganismosPage() {
  return (
    <>
      <title>{`Unidades organizacionales - ${siteName()}`}</title>
      <TabUnidadesOrganizacionales />
    </>
  )
}
