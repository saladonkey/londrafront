import React, { useEffect, useState } from 'react'
import {
  FlujoAprobacionConfigType,
  FlujoAprobacionValorType,
  FlujoAprobacionParamsType,
} from './types'
import { Box, Grid, Typography } from '@mui/material'
import { DestinatarioItem, DocumentoForm } from '@/types/hojaRutaTypes'
import { useController, useFormContext } from 'react-hook-form'
import { ItemName, RenderFormProps } from '..'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'
import {
  actualizarOpcionesDe,
  actualizarOpcionesPara,
  actualizarOpcionesVia,
} from './flujoAprobacion.utils'

type Props = RenderFormProps<
  FlujoAprobacionConfigType,
  FlujoAprobacionValorType,
  FlujoAprobacionParamsType
>

export function FlujoAprobacionForm({
  name,
  config,
  disabled,
  params,
  plantilla,
}: Props) {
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
    <Box id={`${ItemName.flujoAprobacion}-form`}>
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
              onChange={fieldPara.onChange}
              multiple={plantilla?.multiplesPara}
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
  )
}
