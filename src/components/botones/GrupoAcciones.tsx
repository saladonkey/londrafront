import { BotonAcciones } from '@/components/botones/BotonAcciones'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { AccionItem } from '@/types/hojaRutaTypes'
import { Box, useTheme } from '@mui/material'

type Props = {
  name: string
  label?: string
  loading?: boolean
  acciones: AccionItem[]
  cantidadAccionesVisible?: number
  color?: 'primary' | 'secondary' | 'inherit'
  colorHex?: string
  fontSize?: 'large' | 'medium' | 'small'
}

export const GrupoAcciones = ({
  name,
  label = 'Más acciones',
  loading,
  acciones,
  cantidadAccionesVisible = 2,
  color,
  colorHex,
  fontSize,
}: Props) => {
  const accionesPrincipales =
    acciones.length > cantidadAccionesVisible
      ? [...acciones].slice(0, cantidadAccionesVisible)
      : [...acciones]
  const accionesSecundarias =
    acciones.length > cantidadAccionesVisible
      ? [...acciones].slice(cantidadAccionesVisible)
      : []

  if (accionesSecundarias.length === 1) {
    const unicoItem = accionesSecundarias.pop()
    unicoItem && accionesPrincipales.push(unicoItem)
  }

  const theme = useTheme()

  return (
    <>
      <>
        <Box
          display={'flex'}
          className="row-actions"
          sx={{ visibility: 'unset' }}
        >
          {accionesPrincipales.map((accion, accionIndex) => {
            return (
              <IconoTooltip
                sx={{ mt: '0px', mb: '0px', color: colorHex }}
                key={accionIndex}
                titulo={accion.label}
                icono={accion.icono}
                iconoSvg={accion.iconoSvg}
                fontSize={fontSize}
                accion={accion.onClick}
                desactivado={loading || accion.disabled}
                color={
                  colorHex
                    ? 'inherit'
                    : accion.color ||
                      (accion.seleccionado ? 'primary' : 'secondary')
                }
                name={accion.name}
                id={`accion_${accion.name}_${accionIndex}`}
              />
            )
          })}
          {accionesSecundarias.length > 0 && (
            <BotonAcciones
              id={`btn-mas-acciones-${name}`}
              key={`btn-mas-acciones-${name}`}
              icono={'more_vert'}
              texto={''}
              fontSize={fontSize}
              variante={'icono'}
              label={label}
              color={
                accionesSecundarias.some((accion) => accion.seleccionado)
                  ? theme.palette.primary.main
                  : color || 'inherit'
              }
              desactivado={
                loading ||
                accionesSecundarias.every((accion) => accion.disabled)
              }
              acciones={accionesSecundarias.map((accion) => {
                return {
                  id: accion.name,
                  accion: accion.onClick,
                  icono: accion.icono,
                  iconoSvg: accion.iconoSvg,
                  color: accion.seleccionado ? 'primary' : 'secondary',
                  fontSize,
                  name: accion.name,
                  titulo: accion.label,
                  desactivado: loading || accion.disabled,
                  mostrar: true,
                }
              })}
            />
          )}
        </Box>
      </>
    </>
  )
}
