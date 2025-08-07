import React, { ReactElement } from 'react'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { TextoTruncado } from './TextoTruncado'
import { UsuarioCustom } from './UsuarioCustom'
import { FotoPerfilConPeticion } from '../foto-perfil/FotoPerfilConPeticion'

type Props = {
  //contenedor
  maxWidth?: string
  minWidth?: string
  margin?: string
  flexDirectionColum?: boolean
  contenidoLineas?: number
  estaConmigo?: boolean
  persona?: string
  urlFotoPerfil?: string | null
  genero?: string | null
  participante?: string
}

export const DondeEstaHojaRuta = ({
  //contenedor
  maxWidth = '100%',
  minWidth = '100px',
  margin = '10px 0px 0px 0px',
  flexDirectionColum = true,
  estaConmigo,
  persona,
  participante,
  urlFotoPerfil,
  genero,
}: Props): ReactElement => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  return (
    <Box
      sx={{
        display: 'flex',
        margin: margin,
        maxWidth: maxWidth,
        minWidth: minWidth,
        flexDirection: flexDirectionColum ? 'column' : xs ? 'column' : 'row',
      }}
    >
      {estaConmigo ? (
        <>
          <Box
            display={'flex'}
            justifyContent={'center'}
            alignItems={'center'}
            gap={1}
          >
            <TextoTruncado
              text={'Está conmigo'}
              variant={'inherit'}
              icono={'person'}
              color={'text.secondary'}
              iconoFontSize={'medium'}
              contenidoLineas={1}
              flexDirectionColum={flexDirectionColum}
            />
          </Box>
        </>
      ) : (
        <>
          <Box display={'flex'} flexDirection={'column'} gap={0.5}>
            <TextoTruncado
              text={'Está con:'}
              variant={'inherit'}
              color={'text.secondary'}
              iconoFontSize={'medium'}
              contenidoLineas={1}
              flexDirectionColum={flexDirectionColum}
              margin={'0px 10px 0px 0px'}
            />
            <Box display={'flex'} flexDirection={'row'}>
              <Box mr={2}>
                <FotoPerfilConPeticion
                  id={`idFotoPerfil-${persona}`}
                  imagenUrl={urlFotoPerfil}
                  genero={genero}
                  size="38px"
                />
              </Box>
              <UsuarioCustom
                persona={persona}
                participante={participante}
                variantParticipante="body1"
              />
            </Box>
          </Box>
        </>
      )}
    </Box>
  )
}
