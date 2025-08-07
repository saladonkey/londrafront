import React from 'react'
import { Box, Divider, Typography } from '@mui/material'
import {
  FormInputCheckbox,
  FormInputDropdown,
  FormInputText,
} from '@/components/form'
import { useFormContext } from 'react-hook-form'
import { PlantillaForm } from '@/types/plantillaTypes'
import { regexp } from '@/config/Constantes'
import {
  EstadoTipoDocumento,
  opcionesValidezPlantilla,
  opcionesOrientacion,
  opcionesTamanioPagina,
} from '@/app/admin/(configuracion)/tipos-documento/constants'
import { usePlantilla } from '@/context/PlantillaProvider'

const SeccionComponente = () => {
  const { control, getValues } = useFormContext<PlantillaForm>()

  const { plantillaPublicada } = usePlantilla()

  const tiposPlantilla = [
    { value: 'ESTANDAR', name: 'Estándar' },
    { value: 'EXTERNO', name: 'Externo' },
    { value: 'ANULACION', name: 'Anulación' },
    { value: 'INTERNO_MASIVO', name: 'Interno Masivo' },
  ]

  const tipoPlantillaOptions = tiposPlantilla.map((x) => ({
    key: x.name,
    label: x.name,
    value: x.value,
  }))

  return (
    <>
      <Box m={2}>
        <Box id={'box-tipo'} mb={2}>
          <FormInputDropdown
            id={'tipo'}
            name="plantilla.tipo"
            control={control}
            label="Tipo"
            placeholder="Elija una opción"
            variant="standard"
            disabled={plantillaPublicada}
            options={tipoPlantillaOptions}
            rules={{ required: 'Este campo es requerido' }}
          />
        </Box>
        <Box id={'box-nombre'} mb={2}>
          <FormInputText
            id={'nombre'}
            control={control}
            name="plantilla.nombre"
            variant="standard"
            label="Nombre"
            disabled={plantillaPublicada}
            placeholder="Ejemplo: Informe Técnico"
            rules={{
              required: 'Este campo es requerido',
              validate: (value) => {
                if (!value.trim()) {
                  return 'El nombre no puede contener solo espacios en blanco'
                }
                return true
              },
              minLength: {
                value: 3,
                message: 'Mínimo 3 caracteres',
              },
              maxLength: {
                value: 75,
                message: 'Máximo 75 caracteres',
              },
            }}
          />
        </Box>
        <Box id={'box-sigla'} mb={2}>
          <FormInputText
            id={'sigla'}
            control={control}
            name="plantilla.sigla"
            variant="standard"
            label="Sigla"
            placeholder="Ejemplo: IT"
            disabled={
              plantillaPublicada ||
              getValues('plantilla.estado') !== EstadoTipoDocumento.BORRADOR
            }
            inputProps={{
              style: { textTransform: 'uppercase' },
            }}
            rules={{
              required: 'Este campo es requerido',
              validate: (value) => {
                if (/\s/.test(value)) {
                  return 'La sigla no debe contener espacios en blanco'
                }
                if (!regexp.siglaPlantilla.test(value)) {
                  return 'La sigla no es válida'
                }
                return true
              },
              minLength: {
                value: 2,
                message: 'Mínimo 2 caracteres',
              },
              maxLength: {
                value: 15,
                message: 'Máximo 15 caracteres',
              },
            }}
            upperCase={true}
          />
        </Box>
        <Box id={'box-validezLegal'} mb={2}>
          <FormInputDropdown
            id={'validezLegal'}
            name="plantilla.validezLegal"
            control={control}
            label="Validez Legal"
            placeholder="Elija una opción"
            variant="standard"
            disabled={plantillaPublicada}
            options={opcionesValidezPlantilla}
            rules={{ required: 'Este campo es requerido' }}
          />
        </Box>
        <Box id={'box-multiplesPara'}>
          <FormInputCheckbox
            id="multiplesPara"
            name="plantilla.multiplesPara"
            control={control}
            label="Múltiples para"
            disabled={plantillaPublicada}
          />
        </Box>

        <Divider />

        <Box py={2}>
          <Typography align="center" color={'text.disabled'}>
            Configuración de página para la vista PDF
          </Typography>
        </Box>

        <table width={'100%'}>
          <tbody>
            <tr>
              <td width={'50%'}>
                <FormInputDropdown
                  id={'configPagina-tamanio'}
                  name="plantilla.configPagina.tamanio"
                  control={control}
                  label="Tamaño"
                  placeholder="Elija una opción"
                  variant="standard"
                  disabled={plantillaPublicada}
                  options={opcionesTamanioPagina}
                  rules={{ required: 'Este campo es requerido' }}
                />
              </td>
              <td width={'50%'}>
                <FormInputDropdown
                  id={'configPagina-orientacion'}
                  name="plantilla.configPagina.orientacion"
                  control={control}
                  label="Orientación"
                  placeholder="Elija una opción"
                  variant="standard"
                  disabled={plantillaPublicada}
                  options={opcionesOrientacion}
                  rules={{ required: 'Este campo es requerido' }}
                />
              </td>
            </tr>
            <tr>
              <td>
                <FormInputText
                  id={'margenSuperior'}
                  control={control}
                  name="plantilla.configPagina.margenSuperior"
                  variant="standard"
                  label="Margen sup. (cm)"
                  disabled={plantillaPublicada}
                  placeholder="Ej.: 5.5"
                  rules={{
                    required: 'Este campo es requerido',
                    validate: (value) => {
                      if (value && !/^\d+(\.\d+)?$/.test(String(value))) {
                        return 'Debe ser un número positivo (Ej.: 1.5)'
                      }
                      return true
                    },
                    minLength: {
                      value: 1,
                      message: 'El campo debe tener mínimo 1 carácter',
                    },
                    maxLength: {
                      value: 23,
                      message: 'El campo debe tener máximo 23 caracteres',
                    },
                  }}
                />
              </td>
              <td>
                <FormInputText
                  id={'margenInferior'}
                  control={control}
                  name="plantilla.configPagina.margenInferior"
                  variant="standard"
                  label="Margen inf. (cm)"
                  disabled={plantillaPublicada}
                  placeholder="Ej.: 2.5"
                  rules={{
                    required: 'Este campo es requerido',
                    validate: (value) => {
                      if (value && !/^\d+(\.\d+)?$/.test(String(value))) {
                        return 'Debe ser un número positivo (Ej.: 1.5)'
                      }
                      return true
                    },
                    minLength: {
                      value: 1,
                      message: 'El campo debe tener mínimo 1 carácter',
                    },
                    maxLength: {
                      value: 23,
                      message: 'El campo debe tener máximo 23 caracteres',
                    },
                  }}
                />
              </td>
            </tr>
            <tr>
              <td>
                <FormInputText
                  id={'margenIzquierdo'}
                  control={control}
                  name="plantilla.configPagina.margenIzquierdo"
                  variant="standard"
                  label="Margen izq. (cm)"
                  disabled={plantillaPublicada}
                  placeholder="Ej.: 1.5"
                  rules={{
                    required: 'Este campo es requerido',
                    validate: (value) => {
                      if (value && !/^\d+(\.\d+)?$/.test(String(value))) {
                        return 'Debe ser un número positivo (Ej.: 1.5)'
                      }
                      return true
                    },
                    minLength: {
                      value: 1,
                      message: 'El campo debe tener mínimo 1 carácter',
                    },
                    maxLength: {
                      value: 23,
                      message: 'El campo debe tener máximo 23 caracteres',
                    },
                  }}
                />
              </td>
              <td>
                <FormInputText
                  id={'margenDerecho'}
                  control={control}
                  name="plantilla.configPagina.margenDerecho"
                  variant="standard"
                  label="Margen der. (cm)"
                  disabled={plantillaPublicada}
                  placeholder="Ej.: 1.5"
                  rules={{
                    required: 'Este campo es requerido',
                    validate: (value) => {
                      if (value && !/^\d+(\.\d+)?$/.test(String(value))) {
                        return 'Debe ser un número positivo (Ej.: 1.5)'
                      }
                      return true
                    },
                    minLength: {
                      value: 1,
                      message: 'El campo debe tener mínimo 1 carácter',
                    },
                    maxLength: {
                      value: 23,
                      message: 'El campo debe tener máximo 23 caracteres',
                    },
                  }}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </Box>
    </>
  )
}

export const SeccionInfoPlantilla = SeccionComponente
