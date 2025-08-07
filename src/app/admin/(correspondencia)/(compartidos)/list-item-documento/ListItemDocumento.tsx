import { BotonAcciones } from '@/components/botones/BotonAcciones'
import { AccionItem, DocumentoInfo } from '@/types/hojaRutaTypes'
import { Box, ListItemButton, Typography, useTheme } from '@mui/material'

type Props = {
  docInfo: DocumentoInfo
  accionSeleccionar?: () => void
  accionAbrirDocumento?: () => void
  seleccionado?: boolean
  accionesMenu?: AccionItem[]
}

export const ListItemDocumento = ({
  docInfo,
  accionSeleccionar,
  accionAbrirDocumento,
  seleccionado,
  accionesMenu,
}: Props) => {
  const theme = useTheme()
  return (
    <ListItemButton
      onClick={accionSeleccionar}
      onDoubleClick={accionAbrirDocumento}
      sx={{
        width: '100%',
        borderLeft: `solid ${seleccionado ? theme.palette.primary.main : theme.palette.divider} 2px`,
      }}
    >
      <Box width={'100%'}>
        <Box
          sx={{
            color: seleccionado ? theme.palette.primary.main : undefined,
          }}
        >
          <Typography noWrap variant="caption" color="inherit">
            {docInfo.cite}
          </Typography>
        </Box>
        <Box width={'100%'} overflow={'hidden'}>
          <Typography noWrap color="inherit">
            {docInfo.asunto}
          </Typography>
        </Box>

        <Box display={'flex'} width={'100%'} alignItems={'center'}>
          <Box mr="auto">
            <Typography color={'inherit'} align="left" variant="caption" noWrap>
              26/03/2024 08:30
            </Typography>
          </Box>
          {accionesMenu && accionesMenu.length > 0 && (
            <Box>
              <BotonAcciones
                id={'agregarModuloSeccion'}
                key={'agregarModuloSeccion'}
                icono={'more_vert'}
                texto={''}
                variante={'icono'}
                label={'Más acciones'}
                color="action"
                acciones={accionesMenu.map((accion, accionIndex) => {
                  return {
                    id: `accion-${accionIndex}`,
                    mostrar: true,
                    titulo: accion.label,
                    accion: accion.onClick,
                    desactivado: accion.disabled,
                    icono: accion.icono,
                    name: accion.label,
                  }
                })}
              />
            </Box>
          )}
        </Box>
      </Box>
    </ListItemButton>
  )
}
