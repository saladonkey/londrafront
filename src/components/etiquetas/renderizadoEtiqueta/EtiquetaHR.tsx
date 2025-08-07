import { alpha, Box, Theme } from '@mui/material'
import { ListadoEtiquetaType } from '@/types/etiquetasType'
import { KeyboardArrowDown, KeyboardArrowRight } from '@mui/icons-material'
import { RenderLabelEtiqueta } from './RenderLabelEtiqueta'
import { AccionEditarEtiqueta } from './AccionEditarEtiqueta'
import { IconoEtiquetaSvg } from './IconoEtiquetaSvg'
import ModaEtiquetaHR, { ModalAbrirEtiqueta } from '../ModaEtiquetaHR'
import { useRef } from 'react'
import { useProgresoLinealPagina } from '../../nProgressBar/ProgresoLinealPagina'
import { useQueryParams } from '@/context/QueryParamsProvider'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthProvider'
import { IdRolEnum } from '@/config/Constantes'

type Props = {
  data: ListadoEtiquetaType
  theme: Theme
  nivel: number
  expandir: boolean
  existeHijo: boolean
  ocultarAcciones?: boolean
  accionCollapse: () => void
}

export const EtiquetaHR = ({
  data,
  theme,
  nivel,
  expandir,
  existeHijo,
  ocultarAcciones,
  accionCollapse,
}: Props) => {
  const obtenerIconoYColor = () => {
    const Icon = expandir ? KeyboardArrowDown : KeyboardArrowRight
    const color = existeHijo ? 'text.secondary' : 'transparent'
    return { Icon, color }
  }

  const { etiqueta } = useQueryParams()
  const { rolUsuario } = useAuth()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { Icon, color } = obtenerIconoYColor()

  const modalRef = useRef<ModalAbrirEtiqueta>(null)

  const accionAbrirModal = (value: string) => {
    if (modalRef.current) {
      modalRef.current.abrirModaEtiquetaHR(value)
    }
  }

  const pathname = usePathname()

  const rutaActiva =
    etiqueta === data.id && pathname.includes('/admin/etiquetas', 0)

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          pl: nivel * 1.5 + 1,
          pr: 1,
          height: '30px',
          bgcolor:
            etiqueta === data.id && rutaActiva
              ? alpha(theme.palette.primary.main, 0.1)
              : 'transparent',
          position: 'relative',
          '&:hover': {
            bgcolor:
              etiqueta === data.id && rutaActiva
                ? undefined
                : alpha(theme.palette.grey[500], 0.1),
            '& .cantidad': {
              display: 'none',
            },
            '& .editar': {
              display: 'block',
            },
          },
          '.etiqueta-label': {
            display: 'block',
            color:
              etiqueta === data.id && rutaActiva
                ? 'primary.main'
                : 'text.secondary',
            '&:hover': {
              cursor: 'pointer',
              color:
                etiqueta === data.id && rutaActiva ? undefined : 'text.primary',
            },
          },
        }}
      >
        <Box
          display={'flex'}
          alignItems={'center'}
          sx={{
            pb: 0.5,
            color: color,
            '&:hover':
              color === 'transparent'
                ? undefined
                : {
                    cursor: 'pointer',
                    color: theme.palette.text.primary,
                  },
          }}
        >
          <Icon onClick={accionCollapse} fontSize="small" color="inherit" />
        </Box>

        <Box display={'flex'} alignItems={'center'} mr={0.5} ml={0.5}>
          <IconoEtiquetaSvg color={data.color} />
        </Box>

        <RenderLabelEtiqueta
          label={data.nombre}
          nowrap={'tooltip'}
          onClick={() => {
            if (IdRolEnum.FUNCIONARIO === rolUsuario?.idRol) {
              cambiarDeRuta(`/admin/etiquetas/${data.id}`)
            } else if (
              IdRolEnum.VENTANILLA === rolUsuario?.idRol ||
              IdRolEnum.GESTOR_CORRESPONDENCIA === rolUsuario?.idRol
            ) {
              cambiarDeRuta(`/admin/ventanilla-etiquetas/${data.id}`)
            } else if (IdRolEnum.GESTOR_SALIDA === rolUsuario?.idRol) {
              cambiarDeRuta(`/admin/gestor-etiquetas/${data.id}`)
            }
          }}
        />

        {!ocultarAcciones && (
          <AccionEditarEtiqueta
            id={data.id}
            cantidad={data.cantidad}
            idPadre={data.id}
            acciones={data.acciones}
            accionAbrirModal={accionAbrirModal}
            theme={theme}
          />
        )}
      </Box>

      <ModaEtiquetaHR ref={modalRef} theme={theme} data={data} />
    </>
  )
}
