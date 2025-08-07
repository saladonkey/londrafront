import {
  Box,
  Checkbox,
  FormControlLabel,
  TextField,
  Typography,
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { ArchivoAdjuntoConfigType } from './types'
import { RenderConfigProps } from '..'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { PlantillaForm } from '@/types/plantillaTypes'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { AlertCustom } from '@/components/alerts/AlertCustom'
import { DropzoneCustom } from '@/components/archivos/DropzoneCustom'
import { useAuth } from '@/context/AuthProvider'
import { useDebouncedCallback } from 'use-debounce'

type Props = RenderConfigProps

export function ArchivoAdjuntoConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as ArchivoAdjuntoConfigType

  const [value, setValue] = useState(config.titulo)
  const updateDebounced = useDebouncedCallback(update, 200)

  useEffect(() => {
    setValue(config.titulo)
  }, [config.titulo])

  const { obtenerConfigGlobal } = useAuth()
  const configGlobal = obtenerConfigGlobal()

  const renderFormEjemplo = () => {
    return (
      <>
        {config.titulo && (
          <Box mb={1}>
            <Typography fontWeight={500}>
              {config.titulo} {config.requerido ? '*' : ''}
            </Typography>
          </Box>
        )}
        <Box>
          <DropzoneCustom
            origen="funcionario"
            id={`${componente.etiqueta}_${posicion}`}
            multiple
            value={JSON.stringify([])}
            maxFiles={Number(config.cantidad)}
            maxSize={Number(config.tamanioMaximoBytes)}
            ocultarLabelCantidadMaxima={config.ocultarLabelCantidadMaxima}
            ocultarLabelTamanioMaximo={config.ocultarLabelTamanioMaximo}
            disabled
          />
        </Box>
      </>
    )
  }

  const renderFormConfig = () => {
    return (
      <table width={'100%'}>
        <tbody>
          <tr>
            <td colSpan={3}>
              <TextField
                id={`${componente.etiqueta}_${posicion}-config-titulo`}
                label="Título (opcional)"
                fullWidth
                variant="standard"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  const newConfig: ArchivoAdjuntoConfigType = {
                    ...config,
                    titulo: e.target.value,
                  }
                  updateDebounced(posicion, {
                    ...compPlantilla,
                    config: newConfig,
                  })
                }}
              />
            </td>
          </tr>
          <tr>
            <td>
              <AlertCustom
                mensaje={`Cantidad máxima permitida: ${configGlobal.archivos.cantidadMaxima}`}
              />
              <TextField
                id={`${componente.etiqueta}_${posicion}-config-cantidad`}
                label="Cantidad"
                variant="standard"
                value={String(config.cantidad)}
                onChange={(e) => {
                  const newConfig: ArchivoAdjuntoConfigType = {
                    ...config,
                    cantidad: e.target.value,
                  }
                  update(posicion, { ...compPlantilla, config: newConfig })
                }}
              />
            </td>
          </tr>
          <tr>
            <td>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-cantidad-maxima`}
                    value={config.ocultarLabelCantidadMaxima}
                    checked={config.ocultarLabelCantidadMaxima}
                    onChange={(e) => {
                      const newConfig: ArchivoAdjuntoConfigType = {
                        ...config,
                        ocultarLabelCantidadMaxima: e.target.checked,
                      }
                      update(posicion, {
                        ...compPlantilla,
                        config: newConfig,
                      })
                    }}
                  />
                }
                label="Ocultar label cantidad máxima"
              />
            </td>
          </tr>
          <tr>
            <td>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-tamanio-maximo`}
                    value={config.ocultarLabelTamanioMaximo}
                    checked={config.ocultarLabelTamanioMaximo}
                    onChange={(e) => {
                      const newConfig: ArchivoAdjuntoConfigType = {
                        ...config,
                        ocultarLabelTamanioMaximo: e.target.checked,
                      }
                      update(posicion, {
                        ...compPlantilla,
                        config: newConfig,
                      })
                    }}
                  />
                }
                label="Ocultar label tamaño máximo"
              />
            </td>
          </tr>
        </tbody>
      </table>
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
