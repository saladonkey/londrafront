import {
  Autocomplete,
  AutocompleteChangeReason,
  Box,
  Checkbox,
  Grid,
  MenuItem,
  TextField,
  useTheme,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import React, { useEffect, useState } from 'react'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { optionType } from '@/components/form'
import { ReferenciaItem } from '@/types/hojaRutaTypes'
import { CancelRounded } from '@mui/icons-material'

export interface FiltroType {
  idReferencia: optionType | undefined
}

export interface FiltroReferenciasType {
  idHojaRutaSeleccionado?: string
  filtroIdReferencia: optionType | undefined

  accionCorrecta: (
    filtros: FiltroType,
    value: { id: string; cite: string }[]
  ) => void // Agrega value aquí
  accionCerrar: () => void
  cargando?: boolean
}

export const FiltroReferencias = ({
  idHojaRutaSeleccionado,
  filtroIdReferencia,
  accionCorrecta,
}: FiltroReferenciasType) => {
  const { watch } = useForm<FiltroType>({
    defaultValues: {
      idReferencia: filtroIdReferencia,
    },
  })
  // Proveedor de la sesión

  const { sesionPeticionDatos } = useSession()
  const [todasReferencias, setTodasReferencias] = useState<ReferenciaItem[]>([])

  const peticionBuscarReferencias = async (filtro: string) => {
    if (filtro) {
      const { esCorrecto, datos } = await sesionPeticionDatos<any>({
        url: `${Constantes.baseUrl}/hojas-ruta/referencias`,
        params: { idHojaRuta: idHojaRutaSeleccionado, filtro: filtro },
      })
      if (!esCorrecto) return
      const result = datos.filas.map((item: any) => ({
        id: item.idHojaRuta,
        cite: item.cite,
      }))

      setTodasReferencias(result)
    }
  }

  const [value, setValue] = useState<{ id: string; cite: string }[]>([])

  const debouncedOrgnanismos = useDebouncedCallback((filtro: string) => {
    peticionBuscarReferencias(filtro)
  }, 1000)

  const idOrganismoFiltroWatch: optionType | undefined = watch('idReferencia')

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros, value)
  }, 100)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }
  useEffect(() => {
    actualizacionFiltros({
      idReferencia: idOrganismoFiltroWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const theme = useTheme()

  const [inputValue, setInputValue] = useState('')

  const handleChange = (
    event: React.ChangeEvent<{}>,
    newValue: { id: string; cite: string }[],
    reason: AutocompleteChangeReason
  ) => {
    if (reason === 'removeOption') {
      if (
        newValue.filter((item) => item !== undefined).length === newValue.length
      ) {
        setValue(newValue)
      }
    } else {
      const clickedItemId = newValue[newValue.length - 1]?.id
      const updatedValue = value.filter((item) => item.id !== clickedItemId)
      const itemWasSelected = value.some((item) => item.id === clickedItemId)
      if (itemWasSelected) {
        setValue(updatedValue)
      } else {
        setValue([...value, newValue[newValue.length - 1]])
      }
    }
  }

  return (
    <Box>
      <Grid container direction="row">
        <Autocomplete
          sx={{ m: 1, width: '100%' }}
          multiple
          id={'idReferencia'}
          key={'key-tags-standard'}
          options={todasReferencias}
          getOptionLabel={(option) => (option ? option.cite : '')}
          value={value}
          onChange={handleChange}
          inputValue={inputValue}
          clearOnBlur={false}
          noOptionsText="No existe coincidencias"
          disableCloseOnSelect
          renderOption={(props, option) => {
            const isSelected = value.some((item) => item.id === option.id)
            return (
              <MenuItem
                value={option.id}
                sx={{ justifyContent: 'space-between' }}
                {...props}
              >
                <Checkbox checked={isSelected} />
                {option.cite}
              </MenuItem>
            )
          }}
          renderInput={(params) => (
            <TextField
              key={'unique-key-for-textfield'}
              {...params}
              variant="outlined"
              label="Nuevas referencias"
              placeholder="Buscar"
              InputProps={{
                ...params.InputProps,
                endAdornment: null,
              }}
              onChange={(event) => {
                debouncedOrgnanismos(event.target.value)
                setInputValue(event.target.value)
              }}
            />
          )}
          ChipProps={{
            sx: {
              backgroundColor: `${theme.palette.primary.dark}`,
              color: 'white',
            },
            deleteIcon: <CancelRounded style={{ color: 'white' }} />, // Aquí se usa el nuevo icono de eliminación
          }}
        />{' '}
      </Grid>
    </Box>
  )
}
