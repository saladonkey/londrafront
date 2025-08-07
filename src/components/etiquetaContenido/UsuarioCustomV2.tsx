import { Box, IconButton, Typography } from '@mui/material'
import { FotoPerfilConPeticion } from '../foto-perfil/FotoPerfilConPeticion'
import { TextoTruncado, VariantType } from './TextoTruncado'
import { Icono } from '../Icono'
import { TooltipCustom } from '../tooltip/TooltipCustom'

type Props = {
  tipoIcono?: string | null
  titulo: string
  id: string
  genero?: string | null
  check?: boolean
  titulo2?: string
  srcFotoPerfil?: string | null
  eresTu?: boolean
  tituloReact?: React.ReactNode

  //opcioneles disenio
  variantTitulo?: VariantType
  colorTitulo?: string
  fontWeightTitulo?: number

  variantTitulo2?: VariantType
  colorTitulo2?: string
  fontWeightTitulo2?: number

  titulo3?: string
  variantTitulo3?: VariantType
  colorTitulo3?: string
  fontWeightTitulo3?: number

  label?: string | null
  textoAyuda?: string | null
}
export const UsuarioCustomV2 = ({
  tipoIcono,
  titulo,
  id,
  eresTu,
  titulo2,
  genero,
  check,
  srcFotoPerfil,
  tituloReact,
  //disenio
  variantTitulo = 'body1',
  colorTitulo = 'text.primary', //'primary.main'
  fontWeightTitulo = 400,
  variantTitulo2 = 'caption',
  colorTitulo2 = 'text.secondary',
  fontWeightTitulo2 = 300,
  titulo3,
  variantTitulo3 = 'caption',
  colorTitulo3 = 'text.secondary',
  fontWeightTitulo3 = 300,
  label,
  textoAyuda,
}: Props) => {
  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Box style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Typography color="primary">{label}</Typography>
          {textoAyuda && (
            <TooltipCustom title={textoAyuda}>
              <IconButton size="small" sx={{ p: 0, ml: 1 }}>
                <Icono>help_outline</Icono>
              </IconButton>
            </TooltipCustom>
          )}
        </Box>
      )}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
        }}
      >
        <FotoPerfilConPeticion
          id={id}
          size={'40px'}
          genero={genero}
          tipoIcono={tipoIcono}
          imagenUrl={srcFotoPerfil}
        />

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
          }}
        >
          <Box sx={{ display: 'flex', gap: 1 }}>
            {titulo && (
              <TextoTruncado
                text={titulo}
                variant={variantTitulo}
                color={colorTitulo}
                fontWeight={fontWeightTitulo}
                contenidoLineas={1}
              />
            )}
            {eresTu && (
              <TextoTruncado
                text={'(tú)'}
                variant={variantTitulo}
                color={colorTitulo}
                fontWeight={fontWeightTitulo}
                contenidoLineas={1}
              />
            )}
          </Box>

          {titulo2 && (
            <TextoTruncado
              text={titulo2}
              variant={variantTitulo2}
              color={colorTitulo2}
              fontWeight={fontWeightTitulo2}
              contenidoLineas={1}
            />
          )}
          {titulo3 && (
            <TextoTruncado
              text={titulo3}
              variant={variantTitulo3}
              color={colorTitulo3}
              fontWeight={fontWeightTitulo3}
              contenidoLineas={1}
            />
          )}
        </Box>
        {check && <Icono color={'success'}>task_alt</Icono>}

        <Box sx={{ flexShrink: 0 }}>{tituloReact}</Box>
      </Box>
    </Box>
  )
}
