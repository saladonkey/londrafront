'use client'
import { MainContainer } from '@/components/containers'
import { TablaAprobacionesDocumentos } from './ui/TablaAprobacionesDocumentos'
import { siteName } from '@/utils'

const AprobacionesPage = () => {
  return (
    <MainContainer>
      <title>{`Aprobar y firmar - ${siteName()}`}</title>
      <TablaAprobacionesDocumentos />
    </MainContainer>
  )
}

export default AprobacionesPage
