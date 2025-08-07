import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { ParamTipoCompartir } from '@/types/compartirTypes'
import { alpha, Box, Collapse, Grid, Theme, Typography } from '@mui/material'
import { DatosDialogoType } from '../DetalleCompartir'
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { FormInputText } from '@/components/form'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'

export type DejarDeCompartirDocHRType = {
  idDocHR: string
  tipo: ParamTipoCompartir
}
export type FiltroUserCompartidoType = {
  nombre?: string
  cargo?: string
  filtro?: string
}

type Props = {
  theme: Theme
  titulo: string
  idDocHR?: string
  loading?: boolean
  tipo?: ParamTipoCompartir
  mostrarBoton?: boolean
  ocultarBorde?: boolean
  ocultarPx?: boolean
  limpiarFiltro?: () => void
  filtroUsuarios?: (value: FiltroUserCompartidoType) => void
  setDataDialogo?: (value: DatosDialogoType) => void
  filtroGeneral?: boolean
}

export type TituloCompartirRef = {
  actualizarFiltro: (value: boolean) => void
}

const TituloCompartir: React.ForwardRefRenderFunction<
  TituloCompartirRef,
  Props
> = (
  {
    titulo,
    theme,
    loading,
    tipo,
    idDocHR,
    mostrarBoton,
    ocultarBorde,
    ocultarPx,
    filtroGeneral = true,
    filtroUsuarios,
    setDataDialogo,
  },
  ref
) => {
  const [mostrarFiltro, setMostrarFiltro] = useState<boolean>(false)

  const { control, watch, reset } = useForm<FiltroUserCompartidoType>({
    defaultValues: {
      nombre: '',
      cargo: '',
      filtro: '',
    },
  })

  const nombreFiltro: string | undefined = watch('nombre')
  const cargoFiltro: string | undefined = watch('cargo')
  const filtroFiltro: string | undefined = watch('filtro')

  useEffect(() => {
    actualizacionFiltros({
      nombre: nombreFiltro,
      cargo: cargoFiltro,
      filtro: filtroFiltro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreFiltro, cargoFiltro, filtroFiltro])

  useImperativeHandle(ref, () => ({
    actualizarFiltro,
  }))

  const debounced = useDebouncedCallback(
    (filtros: FiltroUserCompartidoType) => {
      filtroUsuarios && filtroUsuarios(filtros)
    },
    500
  )

  const actualizacionFiltros = (filtros: FiltroUserCompartidoType) => {
    debounced(filtros)
  }

  const actualizarFiltro = (value: boolean) => {
    if (!value) {
      reset()
    }
    setMostrarFiltro(value)
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: ocultarPx ? 0 : 2,
        }}
      >
        <Typography
          variant={'body1'}
          sx={{
            fontWeight: 450,
            width: '100%',
            borderBottom: ocultarBorde
              ? {}
              : `1px solid ${theme.palette.divider}`,
          }}
        >
          {titulo}
        </Typography>

        {setDataDialogo && tipo && mostrarBoton && idDocHR && (
          <Box mr={-1} display={'flex'}>
            <IconoTooltip
              id={`filtro`}
              name={'filtro'}
              titulo={!mostrarFiltro ? 'Buscar' : 'Ocultar filtro'}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: theme.palette.primary.main,
                },
              }}
              desactivado={loading}
              fontSize={'small'}
              icono={'search'}
              padingIconButon="3px"
              accion={() => {
                actualizarFiltro(!mostrarFiltro)
              }}
            />

            <IconoTooltip
              id={`dejar-de-compartir`}
              name={'dejar-de-compartir'}
              titulo={'Dejar de compartir'}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: theme.palette.error.main,
                },
              }}
              desactivado={loading}
              fontSize={'small'}
              icono={'delete'}
              padingIconButon="3px"
              accion={() => {
                setDataDialogo({
                  titulo: `Dejar de compartir ${tipo === ParamTipoCompartir.DOCUMENTO ? 'el documento' : 'la hoja de ruta'}`,
                  tipoDialogo: 'remover-todo',
                  tipo,
                  idDocHR,
                  mostrar: true,
                  mensaje: (
                    <Typography variant={'body1'} p={2}>
                      Al dejar de compartir{' '}
                      <span style={{ fontWeight: 500 }}>
                        {tipo === ParamTipoCompartir.DOCUMENTO
                          ? 'el documento'
                          : 'la hoja de ruta'}
                      </span>{' '}
                      los usuarios asociados ya no tendrán acceso al mismo.
                      ¿Desea continuar?
                    </Typography>
                  ),
                })
              }}
            />
          </Box>
        )}
      </Box>

      <Collapse in={mostrarFiltro} timeout="auto" unmountOnExit>
        <Box
          sx={{
            m: 2,
            px: 2,
            py: 1,
            mt: 0,
            display: 'flex',
            bgcolor: alpha(theme.palette.grey[500], 0.05),
            border: `1px solid ${alpha(theme.palette.grey[500], 0.3)}`,
            borderRadius: '0px 0px 10px 10px',
            borderTop: 'none',
          }}
        >
          <Grid container direction="row" spacing={{ xs: 2, sm: 3 }}>
            {!filtroGeneral && (
              <>
                <Grid item xs={12} sm={6}>
                  <FormInputText
                    id="nombre"
                    name="nombre"
                    control={control}
                    label="Nombre"
                    variant="standard"
                    clearable
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormInputText
                    id="cargo"
                    name="cargo"
                    control={control}
                    label="Cargo"
                    variant="standard"
                    clearable
                  />
                </Grid>
              </>
            )}

            {filtroGeneral && (
              <Grid item xs={12}>
                <FormInputText
                  id="filtro"
                  name="filtro"
                  placeholder="Filtrar por nombre o cargo "
                  control={control}
                  label="Filtro"
                  variant="standard"
                  clearable
                />
              </Grid>
            )}
          </Grid>
        </Box>
      </Collapse>
    </>
  )
}

export default forwardRef(TituloCompartir)
