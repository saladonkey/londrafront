'use client'

import React from 'react'
import FormularioSolicitud from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/crear-solicitud/ui/formulario-solicitud'
import { MainContainer } from '@/components/containers'
import { siteName } from '@/utils'

export default function Page() {
  return (
    <MainContainer>
      <title>{`Nueva Solicitud - ${siteName()}`}</title>

      <FormularioSolicitud
        tituloFormulario={'Ingresa tu solicitud'}
        rutaBotonAtras={'/admin/solicitudes'}
      />
    </MainContainer>
  )
}
