import {
  CreateNewFolderOutlined,
  EditNoteOutlined,
  SvgIconComponent,
} from '@mui/icons-material'
import { Box, Typography, useTheme } from '@mui/material'
import { EstadoHojaRuta } from '@/types/hojaRutaTypes'
import React, { JSXElementConstructor } from 'react'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { formatearFecha } from '@/utils/fechas'

const StyleCards = () => {
  const theme = useTheme()

  const renderEtiquetas = (
    IconComponent: SvgIconComponent,
    label: string,
    value?: string,
    info?: string,
    infoExtra?: string
  ) => (
    <Box sx={{ mt: '4px', mb: '4px', lineHeight: '1', width: '100%' }}>
      <Typography
        noWrap
        color={'primary'}
        sx={{
          display: 'flex',
          alignItems: 'center',
          fontSize: '12px',
          lineHeight: '1.3',
        }}
      >
        <IconComponent
          sx={{ mr: '5px', fontSize: '14px', lineHeight: '1.3' }}
        />
        {label}
      </Typography>
      {value && (
        <Typography
          noWrap
          sx={{ ml: '25px', fontSize: '12px', lineHeight: '1.3' }}
        >
          {value}
        </Typography>
      )}
      {info && (
        <Typography
          noWrap
          sx={{
            ml: '25px',
            fontSize: '12px',
            color: theme.palette.primary.light,
            lineHeight: '1.3',
          }}
        >
          {info}
        </Typography>
      )}
      {infoExtra && (
        <Typography
          noWrap
          sx={{
            ml: '25px',
            fontSize: '12px',
            color: theme.palette.primary.light,
            lineHeight: '1.3',
          }}
        >
          {infoExtra}
        </Typography>
      )}
    </Box>
  )

  const renderEtiquetasUsuario = (
    IconComponent: SvgIconComponent,
    label: string,
    accion: 'hoja_ruta' | 'documento',
    value?: string,
    info?: string,
    infofecha?: string,
    estado?: string
  ) => (
    <Box
      sx={{
        lineHeight: '1',
        width: '100%',
      }}
    >
      <Typography
        color={'primary'}
        sx={{
          display: 'flex',
          alignItems: 'center',
          fontSize: '12px',
          lineHeight: '1.3',
        }}
      >
        <IconComponent sx={{ mr: '5px', fontSize: '14px' }} />
        {label}
      </Typography>
      {value && (
        <Typography
          noWrap
          sx={{
            ml: '20px',
            fontSize: '12px',
            lineHeight: '1.3',
          }}
        >
          {value}
        </Typography>
      )}
      {info && (
        <Typography
          noWrap
          sx={{
            ml: '20px',
            fontSize: '12px',
            color: theme.palette.text.disabled,
            lineHeight: '1.3',
          }}
        >
          {info}
        </Typography>
      )}
      {infofecha && infofecha !== 'sin fecha' && (
        <Box
          sx={{ display: 'flex' }}
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          <Box sx={{ ml: 'auto' }}>
            <TextoTruncado
              text={infofecha ? formatearFecha(infofecha, 'DD/MM/YYYY') : ''}
              variant={'caption'}
              color={'text.secondary'}
              contenidoLineas={1}
              iconoTooltip={'event'}
              label={
                estado === EstadoHojaRuta.CERRADO
                  ? 'Fecha cierre'
                  : accion === 'documento'
                    ? 'Fecha revisado'
                    : 'Fecha derivación'
              }
              textoTooltip={infofecha ? formatearFecha(infofecha) : ''}
              mostrarSiempreTooltip={true}
            />
          </Box>
        </Box>
      )}
    </Box>
  )

  const renderBoxIcon = (IconComponent: SvgIconComponent, tipo: string) => (
    <TooltipCustom
      title={tipo}
      placement={'bottom'}
      closeDelayDispositivoTactil={3000}
    >
      <Box
        p={'0px 5px 0px 5px'}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          maxWidth: '100px',
        }}
      >
        <IconComponent color={'primary'} sx={{ m: '5px', fontSize: '14px' }} />
      </Box>
    </TooltipCustom>
  )
  const renderTooltip = (
    contenido: React.ReactElement<any, string | JSXElementConstructor<any>>,
    title: React.ReactNode
  ) => (
    <TooltipCustom
      title={title}
      placement="top"
      closeDelayDispositivoTactil={3000}
    >
      {contenido}
    </TooltipCustom>
  )

  const marcoAguaIcono = (estado: string) => (
    <>
      {estado === EstadoHojaRuta.NUEVO && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <EditNoteOutlined
            sx={{
              fontSize: '6rem',
              opacity: 0.08,
            }}
          />
        </Box>
      )}

      {estado === EstadoHojaRuta.CREADO && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <CreateNewFolderOutlined
            sx={{
              fontSize: '6rem',
              opacity: 0.08,
            }}
          />
        </Box>
      )}
    </>
  )

  return {
    renderEtiquetas,
    renderEtiquetasUsuario,
    renderBoxIcon,
    marcoAguaIcono,
    renderTooltip,
  }
}

export default StyleCards
