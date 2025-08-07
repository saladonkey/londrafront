import { Box, useTheme } from '@mui/material'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import IconoRolSvg from '../icons/IconoRolSvg'
import { delay } from '@/utils'
import {
  obtenerImagenDefaultUsuario,
  useImagenStorage,
} from '@/context/ImagenesProvider'

export type GuardarBlobFotoType = { blob: string; id: string }

type FotoPerfilProps = {
  id: string
  size?: string
  imagenUrl?: string | null
  tipoIcono?: string | null // CIUDADANO | VENTANILLA | GESTOR
  genero?: string | null
}

export const FotoPerfilConPeticion = ({
  id,
  size = '48px',
  tipoIcono = 'CIUDADANO',
  imagenUrl,
  genero,
}: FotoPerfilProps) => {
  const theme = useTheme()
  const [imagenBlobUrl, setImagenBlobUrl] = useState('')
  const { obtenerImagenBlob } = useImagenStorage()

  const formattedText = (value: string) => {
    let format = value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '_')
      .toUpperCase()

    if (format === 'GESTOR_DE_CORRESPONDENCIA')
      format = 'GESTOR_CORRESPONDENCIA'

    if (format === 'CARGO') format = 'FUNCIONARIO'
    return format
  }

  const errorCargaImagen = async () => {
    await delay(200)
    const imgUrl = obtenerImagenDefaultUsuario(genero)
    setImagenBlobUrl(imgUrl)
  }

  useEffect(() => {
    const init = async () => {
      const img = await obtenerImagenBlob({ url: imagenUrl, genero })
      setImagenBlobUrl(img)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  return (
    <Box
      key={id}
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        position={'relative'}
        borderRadius={'50%'}
        border={`solid ${theme.palette.divider} 1px`}
        width={size}
        height={size}
        sx={{
          backgroundColor:
            theme.palette.mode === 'dark'
              ? theme.palette.grey[800]
              : theme.palette.grey[200],
        }}
        overflow={'hidden'}
      >
        {!imagenBlobUrl && (
          <Box
            width={'100%'}
            height={'100%'}
            display={'flex'}
            alignItems={'center'}
            justifyContent={'center'}
          >
            <IconoRolSvg
              size={'27px'}
              rol={tipoIcono ? formattedText(tipoIcono) : 'CIUDADANO'}
              color={theme.palette.primary.main}
              bgColor={
                theme.palette.mode === 'dark'
                  ? theme.palette.grey[800]
                  : theme.palette.grey[200]
              }
            />
          </Box>
        )}
        {imagenBlobUrl && (
          <Image
            src={imagenBlobUrl}
            alt="Profile"
            fill
            priority
            sizes="(max-width: 512px) 10vw, 10vw"
            style={{ objectFit: 'contain' }}
            onError={errorCargaImagen}
          />
        )}
      </Box>
    </Box>
  )
}
