'use client'
import React from 'react'
import TabVentanilla from './ui/TabVentanilla'
import { siteName } from '@/utils'

export default function OrganismosPage() {
  return (
    <>
      <title>{`Ventanillas - ${siteName()}`}</title>
      <TabVentanilla />
    </>
  )
}
