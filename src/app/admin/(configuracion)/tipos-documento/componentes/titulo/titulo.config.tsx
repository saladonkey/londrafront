import React, { useEffect, useState } from 'react'
import {
  TextPositionTitulo,
  TextSizeTitulo,
  TextWeightTitulo,
  TituloConfigType,
} from './types'
import {
  Box,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material'
import { RenderConfigProps } from '..'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { useDebouncedCallback } from 'use-debounce'

type Props = RenderConfigProps

export function TituloConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as TituloConfigType

  const [value, setValue] = useState(config.titulo)
  const updateDebounced = useDebouncedCallback(update, 200)

  useEffect(() => {
    setValue(config.titulo)
  }, [config.titulo])

  const renderFormEjemplo = () => {
    return (
      <>
        <Box>
          <Typography
            variant="h5"
            fontWeight={config.textWeight}
            align={config.position}
            fontSize={config.textSize}
          >
            {config.titulo}
          </Typography>
        </Box>
      </>
    )
  }

  const renderFormConfig = () => {
    return (
      <Grid container py={1} spacing={1}>
        <Grid item xs={12}>
          <TextField
            id={`${componente.etiqueta}_${posicion}-config-titulo`}
            label="Título"
            fullWidth
            variant="standard"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              const newValue: ComponentePlantillaInfo = {
                ...compPlantilla,
                config: { ...config, titulo: e.target.value },
              }
              updateDebounced(posicion, newValue)
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth variant="standard">
            <InputLabel id="text-size">Tamaño del texto</InputLabel>
            <Select
              labelId="text-size"
              id={`${componente.etiqueta}_${posicion}-config-tamaniofuente`}
              variant="standard"
              value={config.textSize}
              fullWidth
              label="Tamaño de fuente"
              onChange={(event) => {
                const newValue: ComponentePlantillaInfo = {
                  ...compPlantilla,
                  config: { ...config, textSize: event.target.value },
                }
                update(posicion, newValue)
              }}
            >
              <MenuItem value={TextSizeTitulo.LARGE}>Grande</MenuItem>
              <MenuItem value={TextSizeTitulo.MEDIUM}>Mediano</MenuItem>
              <MenuItem value={TextSizeTitulo.SMALL}>Pequeño</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth variant="standard">
            <InputLabel id="text-position">Alineación</InputLabel>
            <Select
              labelId="text-position"
              id={`${componente.etiqueta}_${posicion}-config-alineacion`}
              variant="standard"
              value={config.position}
              fullWidth
              label="Alineación"
              onChange={(event) => {
                const newValue: ComponentePlantillaInfo = {
                  ...compPlantilla,
                  config: { ...config, position: event.target.value },
                }
                update(posicion, newValue)
              }}
            >
              <MenuItem value={TextPositionTitulo.LEFT}>Izquierda</MenuItem>
              <MenuItem value={TextPositionTitulo.CENTER}>Centro</MenuItem>
              <MenuItem value={TextPositionTitulo.RIGHT}>Derecha</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth variant="standard">
            <InputLabel id="text-size">Peso</InputLabel>
            <Select
              labelId="text-weight"
              id={`${componente.etiqueta}_${posicion}-config-peso`}
              variant="standard"
              value={config.textWeight}
              fullWidth
              label="Peso"
              onChange={(event) => {
                const newValue: ComponentePlantillaInfo = {
                  ...compPlantilla,
                  config: { ...config, textWeight: event.target.value },
                }
                update(posicion, newValue)
              }}
            >
              <MenuItem value={TextWeightTitulo.BOLD}>Negrita</MenuItem>
              <MenuItem value={TextWeightTitulo.NORMAL}>Normal</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    )
  }

  if (modoLectura) return <>{renderFormEjemplo()}</>

  return (
    <ConfigItemLayout
      {...props}
      formEjemplo={renderFormEjemplo()}
      formConfig={renderFormConfig()}
    />
  )
}
