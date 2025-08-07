import { Box, Grid } from '@mui/material'

import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect, useState } from 'react'
import { FormInputText } from '@/components/form/FormInputText'
import { optionType } from '@/components/form'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { InterpreteMensajes } from '@/utils'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'

export interface FiltroType {
  nombre: string
  entidad: optionType[] | undefined
  cargo: string
  direccion: string
  tipoPersona: optionType[] | undefined
}

export interface FiltroDestinatarioType {
  filtroDestinatario: string
  filtroEntidad: optionType[] | undefined
  filtroCargo: string
  filtroDireccion: string
  filtroTipoPersona: optionType[] | undefined
  parametros: optionType[]
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
  cargando?: boolean
}

export const FiltroDestinatarios = ({
  filtroEntidad,
  filtroCargo,
  filtroDireccion,
  filtroDestinatario,
  filtroTipoPersona,
  parametros,
  accionCorrecta,
  cargando,
}: FiltroDestinatarioType) => {
  const { control, watch, setValue } = useForm<FiltroType>({
    defaultValues: {
      nombre: filtroDestinatario,
      entidad: filtroEntidad,
      cargo: filtroCargo,
      direccion: filtroDireccion,
      tipoPersona: filtroTipoPersona,
    },
  })
  // Proveedor de la sesión
  const { Alerta } = useAlerts()

  const [entidadesData, setEntidadesData] = useState<optionType[]>([])
  const [loadingAutoComplete, setLoadingAutoComplete] = useState<boolean>(false)
  const { sesionPeticion } = useSession()

  const nombreFiltroWatch: string | undefined = watch('nombre')
  const idEntidadFiltroWatch: optionType[] | undefined = watch('entidad')
  const cargoFiltroWatch: string | undefined = watch('cargo')
  const direccionFiltroWatch: string | undefined = watch('direccion')
  const tipoPersonaFiltroWatch: optionType[] | undefined = watch('tipoPersona')
  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }
  useEffect(() => {
    actualizacionFiltros({
      nombre: nombreFiltroWatch,
      entidad: idEntidadFiltroWatch,
      cargo: cargoFiltroWatch,
      direccion: direccionFiltroWatch,
      tipoPersona: tipoPersonaFiltroWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    nombreFiltroWatch,
    idEntidadFiltroWatch,
    cargoFiltroWatch,
    direccionFiltroWatch,
    tipoPersonaFiltroWatch,
  ])

  const obtenerEntidades = async () => {
    try {
      setLoadingAutoComplete(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/destinatarios/entidades`,
      })

      if (respuesta.datos) {
        setEntidadesData(respuesta.datos)
      }
    } catch (e) {
      imprimir(`Error al obtener entidades: ${e}`)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingAutoComplete(false)
    }
  }

  useEffect(() => {
    obtenerEntidades().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={6} md={4}>
          <FormInputText
            id="nombre"
            name="nombre"
            control={control}
            label="Nombre"
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormInputText
            id="cargo"
            name="cargo"
            control={control}
            label="Cargo"
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormInputText
            id="direccion"
            name="direccion"
            control={control}
            label="Dirección"
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormInputAutocompleteChecklist
            id={'tipoPersona'}
            control={control}
            name={'tipoPersona'}
            bgcolor={'background.paper'}
            variant={'outlined'}
            label={'Tipo destinatario'}
            disabled={false}
            options={parametros}
            accionCerrar={() => {}}
            loading={loadingAutoComplete}
            mostrarCheckList={true}
            limitTags={0}
            posicionSelecciodados={'end'}
            cerrarAutomaticamente={false}
            mostrarChipInicial={true}
            mostrarChip={false}
            colorChip={'default'}
            variantChip={'filled'}
            onChange={() => {
              setValue('entidad', undefined)
            }}
            totalDatos={parametros.length}
          />
        </Grid>

        <Grid item xs={12} sm={12} md={6}>
          <FormInputAutocompleteChecklist
            id={'entidad'}
            control={control}
            name={'entidad'}
            bgcolor={'background.paper'}
            variant={'outlined'}
            label={'Entidad'}
            disabled={false}
            options={entidadesData}
            accionCerrar={() => {}}
            loading={loadingAutoComplete}
            mostrarCheckList={true}
            limitTags={0}
            posicionSelecciodados={'end'}
            cerrarAutomaticamente={false}
            mostrarChipInicial={true}
            mostrarChip={false}
            colorChip={'default'}
            variantChip={'filled'}
            totalDatos={parametros.length}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
