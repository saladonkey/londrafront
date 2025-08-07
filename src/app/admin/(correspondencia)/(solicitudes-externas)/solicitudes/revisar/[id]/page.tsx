'use client'
import { useParams } from 'next/navigation'
import { MainContainer } from '@/components/containers'
import { VistaPreviaSolicitudExternoDoblePanel } from '@/app/admin/(correspondencia)/(compartidos)/solicitudes-externas/VistaPreviaSolicitudExternoDoblePanel'
import { siteName } from '@/utils'

export default function Page() {
  const params = useParams()
  const idSolicitud = String(params.id)

  return (
    <MainContainer>
      <title>{`Revisar solicitud - ${siteName()}`}</title>

      <VistaPreviaSolicitudExternoDoblePanel
        rutaAtras={'/admin/solicitudes/'}
        idSolicitud={idSolicitud}
      />
    </MainContainer>
  )
}
