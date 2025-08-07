import React, { useEffect, useState } from 'react'
import { Box, Collapse, Typography } from '@mui/material'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { useController, useFormContext } from 'react-hook-form'
import { ItemName, RenderFormProps } from '..'
import {
  FormInputRespuestaCiudadano,
  RespuestaCiudadanoItem,
} from '@/components/form/FormInputRespuestaCiudadano'
import {
  ListaCiudadanoParamsType,
  ResponderCiudadanoConfigType,
  RespuestaCiudadanoValorType,
} from './types'
import { actualizarOpcionesCiudadanos } from './respuestaCiudadano.utils'
import { FormInputCheckbox } from '@/components/form'

type Props = RenderFormProps<
  ResponderCiudadanoConfigType,
  RespuestaCiudadanoValorType,
  ListaCiudadanoParamsType
>

export function RespuestaCiudadanoForm({
  name,
  disabled,
  params,
  config,
}: Props) {
  const { control, watch } = useFormContext<DocumentoForm>()
  const { field: fieldContactos } = useController({
    name: `doc.valores.${name}.items`,
    control,
  })

  const { field: fieldResponderCiudadano } = useController({
    name: `doc.valores.${name}.responderCiudadano`,
    control,
  })

  const [opcionesCiudadanos, setOpcionesCiudadano] = useState<
    RespuestaCiudadanoItem[]
  >([])

  const ciudadanosWatch = watch(
    `doc.valores.${name}.items`
  ) as RespuestaCiudadanoItem[]
  const watchResponder = watch(
    `doc.valores.${name}.responderCiudadano`
  ) as boolean

  useEffect(() => {
    if (!params) return
    const { nuevasOpciones: nuevasopcionesCiudadanos } =
      actualizarOpcionesCiudadanos(params, fieldContactos.value || [])
    setOpcionesCiudadano(nuevasopcionesCiudadanos)

    if (config.requerido && watchResponder === undefined) {
      fieldResponderCiudadano.onChange(config.requerido)
    }

    // si la respuesta es solo de un usuario se selecciona automáticamente
    if (
      params.usuariosCiudadanos.length === 1 &&
      (!ciudadanosWatch || ciudadanosWatch.length === 0)
    ) {
      fieldContactos.onChange(nuevasopcionesCiudadanos)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, fieldContactos.value])

  return (
    <Box id={`${ItemName.respuestaCiudadano}-form`}>
      <Box display={'flex'} alignItems={'center'} gap={1}>
        <Typography>Responder solicitud externa</Typography>
        <FormInputCheckbox
          id={`doc.valores.${name}.responderCiudadano`}
          name={`doc.valores.${name}.responderCiudadano`}
          control={control}
          label=""
          disabled={config.requerido}
          onChange={(checked) => {
            fieldResponderCiudadano.onChange(checked)
          }}
        />
      </Box>
      <Collapse in={fieldResponderCiudadano.value}>
        <Box>
          <table>
            <tbody>
              <tr>
                <th
                  align="left"
                  style={{
                    width: '110px',
                    minWidth: '110px',
                    verticalAlign: 'top',
                    paddingTop: '16px',
                  }}
                >
                  <Typography
                    sx={{
                      marginRight: '20px',
                    }}
                    fontWeight={500}
                  >
                    Destinatario(s):
                  </Typography>
                </th>
                <td style={{ width: '100%' }}>
                  <FormInputRespuestaCiudadano
                    id={`${name}-items`}
                    userList={opcionesCiudadanos}
                    value={
                      (fieldContactos.value as RespuestaCiudadanoItem[]) || []
                    }
                    disabled={disabled}
                    onChange={fieldContactos.onChange}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </Box>
      </Collapse>
    </Box>
  )
}
