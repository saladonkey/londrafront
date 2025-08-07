'use client'
import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { siteName } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import dynamic from 'next/dynamic'
import { FilePdfReactProps } from '@/components/preview/reactPdf/PdfReactType'

const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  {
    ssr: false,
  }
)

export default function Page() {
  const theme = useTheme()
  const params = useParams()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const nombreUUID = String(params.uuid)
  const [adjuntoPDFtipoFile, setAdjuntoPDFtipoFile] =
    useState<FilePdfReactProps | null>(null)

  const consultaObtenerAdjuntoPDF = (nombreUUID: string) => {
    setAdjuntoPDFtipoFile(null)
    const url = `${Constantes.baseUrl}/documentos/adjunto/${nombreUUID}`
    setAdjuntoPDFtipoFile({
      url: url,
      nombre: nombreUUID,
    })
  }

  const router = useRouter()

  useEffect(() => {
    if (nombreUUID) {
      consultaObtenerAdjuntoPDF(nombreUUID)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreUUID, router])

  return (
    <>
      <title>{`Adjunto - ${siteName()}`}</title>
      <Box
        sx={{
          left: 0,
          right: 0,
          overflow: 'auto',
          position: 'fixed',
          p: xs ? 0.5 : 4,
          bgcolor: theme.palette.background.default,
          zIndex: theme.zIndex.drawer + 2,
          height: `calc(100vh - ${xs ? '65px' : '70px'})`,
        }}
      >
        {adjuntoPDFtipoFile && <PdfPreviewReact file={adjuntoPDFtipoFile} />}
      </Box>
    </>
  )
}
