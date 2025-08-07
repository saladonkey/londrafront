import React, { useEffect, useState } from 'react'
import {
  DocumentoMasivoConfigType,
  DocumentoMasivoParamsType,
  DocumentoMasivoValorType,
} from './types'
import {
  alpha,
  Box,
  Checkbox,
  Collapse,
  Grid,
  Typography,
  useTheme,
} from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { DestinatarioItem, DocumentoForm } from '@/types/hojaRutaTypes'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'
import { useController, useFormContext } from 'react-hook-form'
import {
  actualizarOpcionesDe,
  actualizarOpcionesPara,
  actualizarOpcionesVia,
} from './documentoMasivo.utils'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

type Props = RenderFormProps<
  DocumentoMasivoConfigType,
  DocumentoMasivoValorType,
  DocumentoMasivoParamsType
>

export function DocumentoMasivoForm({ name, config, disabled, params }: Props) {
  const theme = useTheme()
  const { control } = useFormContext<DocumentoForm>()
  const { field: fieldDe } = useController({
    name: `doc.valores.${name}.de`,
    control,
  })
  const { field: fieldVia } = useController({
    name: `doc.valores.${name}.via`,
    control,
  })
  const { field: fieldPara } = useController({
    name: `doc.valores.${name}.para`,
    control,
  })

  const { field: fieldEnviarMasivo } = useController({
    name: `doc.valores.${name}.enviarMasivo`,
    control,
  })

  const [opcionesDe, setOpcionesDe] = useState<DestinatarioItem[]>([])
  const [opcionesVia, setOpcionesVia] = useState<DestinatarioItem[]>([])
  const [opcionesPara, setOpcionesPara] = useState<DestinatarioItem[]>([])

  useEffect(() => {
    if (!params) return
    const {
      nuevasOpciones: nuevasOpcionesDe,
      seleccionValida: seleccionValidaDe,
    } = actualizarOpcionesDe(
      params,
      fieldDe.value || [],
      fieldVia.value || [],
      fieldPara.value || []
    )
    setOpcionesDe(nuevasOpcionesDe)
    const {
      nuevasOpciones: nuevasOpcionesVia,
      seleccionValida: seleccionValidaVia,
    } = actualizarOpcionesVia(
      params,
      seleccionValidaDe,
      fieldVia.value || [],
      fieldPara.value || []
    )
    setOpcionesVia(nuevasOpcionesVia)
    const { nuevasOpciones: nuevasOpcionesPara } = actualizarOpcionesPara(
      params,
      seleccionValidaDe,
      seleccionValidaVia,
      fieldPara.value || []
    )
    setOpcionesPara(nuevasOpcionesPara)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, fieldDe.value, fieldVia.value, fieldPara.value])

  return (
    <Box id={`${ItemName.documentoMasivo}-form`}>
      <Box
        py={2}
        px={2}
        border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
        borderRadius={2}
      >
        <Box display={'flex'} alignItems={'center'}>
          <Typography fontWeight={500}>Enviar documento masivamente</Typography>
          <Checkbox
            id={`${name}-enviar_masivamente`}
            checked={fieldEnviarMasivo.value}
            disabled={disabled}
            onChange={(e, newCheck) => {
              fieldEnviarMasivo.onChange(newCheck)
            }}
          />
        </Box>

        <Collapse in={fieldEnviarMasivo.value}>
          <Box mt={2}>
            <AlertCustomV2
              mensaje={
                <Box>
                  <Typography>
                    Por cada participante de tipo <strong>Para</strong> definido
                    en esta sección se creará un <strong>documento</strong> con
                    su respectiva <strong>hoja de ruta</strong> la cual a su vez
                    será derivada a este mismo participante.
                  </Typography>
                  <Typography sx={{ mt: 2 }}>
                    Todo este proceso ocurrirá después de que este documento
                    haya sido revisado y aprobado por todos los participantes
                    del proceso de aprobación.
                  </Typography>
                </Box>
              }
              variant="info"
            />
          </Box>

          <Box mt={2}>
            {config.para && (
              <Grid container columnSpacing={2} alignItems={'start'} my={1}>
                <Grid item xs={12} sm="auto">
                  <Box minWidth={'40px'} mt={1}>
                    <Typography fontWeight={500}>Para:</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm>
                  <FormInputDestinatario
                    id={`${name}-para`}
                    userList={opcionesPara}
                    value={(fieldPara.value as DestinatarioItem[]) || []}
                    disabled={disabled}
                    unicoInput
                    onChange={fieldPara.onChange}
                    multiple={true}
                    ocultarFoto
                  />
                </Grid>
              </Grid>
            )}
            {config.via && (
              <Grid container columnSpacing={2} alignItems={'start'} my={1}>
                <Grid item xs={12} sm="auto">
                  <Box minWidth={'40px'} mt={1}>
                    <Typography fontWeight={500}>Via:</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm>
                  <FormInputDestinatario
                    id={`${name}-via`}
                    userList={opcionesVia}
                    value={(fieldVia.value as DestinatarioItem[]) || []}
                    disabled={disabled}
                    multiple
                    ocultarFoto
                    onChange={fieldVia.onChange}
                  />
                </Grid>
              </Grid>
            )}
            {config.de && (
              <Grid container columnSpacing={2} alignItems={'start'} my={1}>
                <Grid item xs={12} sm="auto">
                  <Box minWidth={'40px'} mt={1}>
                    <Typography fontWeight={500}>De:</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm>
                  <FormInputDestinatario
                    id={`${name}-de`}
                    userList={opcionesDe}
                    value={(fieldDe.value as DestinatarioItem[]) || []}
                    disabled={disabled}
                    multiple
                    ocultarFoto
                    onChange={fieldDe.onChange}
                  />
                </Grid>
              </Grid>
            )}
          </Box>
        </Collapse>
      </Box>
    </Box>
  )
}
