'use client'
import { siteName } from '@/utils'
import { MainContainer } from '@/components/containers'
import { TablaCargos } from './ui/TablaCargos'

export default function CargosPage() {
  return (
    <MainContainer>
      <title>{`Cargos - ${siteName()}`}</title>
      <TablaCargos mostrarFiltroOrganismo={true} mostrarFiltroRegional={true} />
    </MainContainer>
  )
}
