import React, { useEffect, useState } from 'react'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { useFieldArray, useForm, useFormContext } from 'react-hook-form'
import { PlantillaForm } from '@/types/plantillaTypes'
import {
  FormInputListaConfigType,
  FormInputListaValorType,
  TipoListaEnum,
} from './types'
import {
  Box,
  Checkbox,
  FormControlLabel,
  TextField,
  Typography,
} from '@mui/material'
import { FormInputDropdown, FormInputDropdownMultiple } from '@/components/form'
import { tipoOpcionesOptions } from './constants'
import { IconoBoton } from '@/components/botones/IconoBoton'
import { useDebouncedCallback } from 'use-debounce'

type Props = RenderConfigProps

export function FormInputListaConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const configTipado = componente.configInicial as
    | FormInputListaConfigType
    | undefined

  const { control: controlConfig, reset: resetConfig } = useForm<{
    config: FormInputListaConfigType
  }>({
    defaultValues: { config: configTipado },
  })

  const valorTipado = componente.valorInicial?.valor as
    | FormInputListaValorType
    | undefined

  const { control: controlFormularioDropdown } = useForm<{
    valor: {
      opcionSeleccionada: string | null
    }
  }>({
    defaultValues: {
      valor: {
        opcionSeleccionada:
          configTipado &&
          configTipado.tipo === TipoListaEnum.SELECCION_SIMPLE &&
          valorTipado &&
          valorTipado.opcionSeleccionada.length > 0
            ? valorTipado.opcionSeleccionada[0]
            : null,
      },
    },
  })

  const { control: controlFormularioDropdownMultiple } = useForm<{
    valor: {
      opcionSeleccionada: (boolean | null)[]
    }
  }>({
    defaultValues: {
      valor: {
        opcionSeleccionada:
          configTipado &&
          configTipado.tipo === TipoListaEnum.SELECCION_MULTIPLE &&
          valorTipado
            ? configTipado.opciones.map((opt) => {
                return valorTipado.opcionSeleccionada.includes(opt)
              })
            : [],
      },
    },
  })

  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as FormInputListaConfigType

  const [opcionesLabel, setOpcionesLabel] = useState<string[]>(
    config.opciones || []
  )

  useEffect(() => {
    resetConfig({ config: config })
    setOpcionesLabel(config.opciones || [])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config])

  const renderFormEjemplo = () => {
    if (config.tipo === TipoListaEnum.SELECCION_SIMPLE) {
      return (
        <>
          <Box mt={1}>
            <FormInputDropdown
              id={`${componente.etiqueta}_${posicion}-valor-opcionSeleccionada`}
              name={`valor.opcionSeleccionada`}
              control={controlFormularioDropdown}
              label={config.label || ''}
              options={config.opciones.map((opt) => ({
                key: opt,
                value: opt,
                label: opt,
              }))}
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
              disabled
            />
          </Box>
        </>
      )
    }

    if (config.tipo === TipoListaEnum.SELECCION_MULTIPLE) {
      return (
        <>
          <Box mt={1}>
            <FormInputDropdownMultiple
              id={`${componente.etiqueta}_${posicion}-valor-opcionSeleccionada`}
              name={`valor.opcionSeleccionada`}
              control={controlFormularioDropdownMultiple}
              label={config.label || ''}
              variant="standard"
              options={config.opciones.map((opt) => ({
                key: opt,
                value: opt,
                label: opt,
              }))}
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
              disabled
            />
          </Box>
        </>
      )
    }

    return <></>
  }

  const handleOptionLabelChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    opcionIndex: number
  ) => {
    const nuevasOpciones = config.opciones.map((opt, optIndex) =>
      optIndex === opcionIndex ? e.target.value : opt
    )
    const newConfig: FormInputListaConfigType = {
      ...config,
      opciones: nuevasOpciones,
    }
    update(posicion, {
      ...compPlantilla,
      config: newConfig,
    })
  }

  const handleOptionLabelChangeDebounced = useDebouncedCallback(
    handleOptionLabelChange,
    1000
  )

  const renderFormConfig = () => {
    return (
      <table width={'100%'}>
        <tbody>
          <tr>
            <td>
              <FormInputDropdown
                id={`${componente.etiqueta}_${posicion}-configTipo`}
                name="config.tipo"
                control={controlConfig}
                label="Tipo"
                options={tipoOpcionesOptions}
                bgcolor="background.paper"
                variant="standard"
                clearable
                onChange={(e) => {
                  const newConfig: FormInputListaConfigType = {
                    ...config,
                    tipo: e.target.value as TipoListaEnum,
                  }
                  update(posicion, { ...compPlantilla, config: newConfig })
                }}
              />
            </td>
            <td align="center" style={{ verticalAlign: 'bottom' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-requerido`}
                    value={config.requerido}
                    checked={config.requerido}
                    onChange={(e) => {
                      const newConfig: FormInputListaConfigType = {
                        ...config,
                        requerido: e.target.checked,
                      }
                      update(posicion, { ...compPlantilla, config: newConfig })
                    }}
                  />
                }
                label="Requerido"
              />
            </td>
          </tr>
          <tr>
            <td colSpan={2}>
              <TextField
                id={`${componente.etiqueta}_${posicion}-config-label`}
                label="Label (opcional)"
                fullWidth
                variant="standard"
                value={config.label || ''}
                onChange={(e) => {
                  const newConfig: FormInputListaConfigType = {
                    ...config,
                    label: e.target.value,
                  }
                  update(posicion, { ...compPlantilla, config: newConfig })
                }}
              />
            </td>
          </tr>
          <tr>
            <td colSpan={2}>
              <Typography variant="body2" fontWeight={500}>
                Opciones:
              </Typography>
              {config.opciones.map((opcion, opcionIndex) => (
                <Box key={opcionIndex} display={'flex'}>
                  <TextField
                    id={`${componente.etiqueta}_${posicion}-config-opciones.${opcionIndex}`}
                    label=""
                    fullWidth
                    variant="standard"
                    value={opcionesLabel[opcionIndex] || ''}
                    onChange={(e) => {
                      const nuevasOpcionesLabel = [...opcionesLabel]
                      nuevasOpcionesLabel[opcionIndex] = e.target.value
                      setOpcionesLabel(nuevasOpcionesLabel)
                      handleOptionLabelChangeDebounced(e, opcionIndex)
                    }}
                  />
                  <IconoBoton
                    id="removerOpcion"
                    accion={() => {
                      const nuevasOpciones: string[] = []
                      config.opciones.map((opt, optIndex) => {
                        if (opcionIndex === optIndex) {
                          // borrar
                        } else {
                          nuevasOpciones.push(opt)
                        }
                      })
                      const newConfig: FormInputListaConfigType = {
                        ...config,
                        opciones: nuevasOpciones,
                      }
                      update(posicion, { ...compPlantilla, config: newConfig })
                      const nuevasOpcionesLabel = [...nuevasOpciones]
                      setOpcionesLabel(nuevasOpcionesLabel)
                    }}
                    descripcion="Remover opción"
                    icono="close"
                    variante="icono"
                    texto="Remover opción"
                  />
                </Box>
              ))}
              <IconoBoton
                id="agregar-opcion"
                descripcion="Agregar opción"
                icono="add"
                texto="Agregar opción"
                variante="icono"
                accion={() => {
                  const totalOpciones = config.opciones.length
                  const nuevoLabel = `Opción ${totalOpciones + 1}`
                  const nuevasOpciones = config.opciones.concat(nuevoLabel)
                  const newConfig: FormInputListaConfigType = {
                    ...config,
                    opciones: nuevasOpciones,
                  }
                  update(posicion, { ...compPlantilla, config: newConfig })

                  const nuevasOpcionesLabel = [...nuevasOpciones]
                  setOpcionesLabel(nuevasOpcionesLabel)
                }}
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
