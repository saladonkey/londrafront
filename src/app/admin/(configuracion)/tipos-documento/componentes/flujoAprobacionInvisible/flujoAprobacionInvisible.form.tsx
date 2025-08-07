import React, { useEffect, useState } from 'react'
import {
  FlujoAprobacionInvisibleConfigType,
  FlujoAprobacionInvisibleParamsType,
  FlujoAprobacionInvisibleValorType,
} from './types'
import { alpha, Box, Grid, Typography, useTheme } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { DestinatarioItem, DocumentoForm } from '@/types/hojaRutaTypes'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'
import { useController, useFormContext } from 'react-hook-form'
import {
  actualizarOpcionesDe,
  actualizarOpcionesPara,
  actualizarOpcionesVia,
} from '../flujoAprobacion/flujoAprobacion.utils'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

type Props = RenderFormProps<
  FlujoAprobacionInvisibleConfigType,
  FlujoAprobacionInvisibleValorType,
  FlujoAprobacionInvisibleParamsType
>

export function FlujoAprobacionInvisibleForm({
  name,
  config,
  disabled,
  params,
  plantilla,
}: Props) {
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
    <>
      <Box
        id={`${ItemName.flujoAprobacionInvisible}-form`}
        py={2}
        px={2}
        border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
        borderRadius={2}
      >
        <Box>
          <Typography fontWeight={500}>
            Flujo de aprobación invisible{' '}
            {config.requerido.de ||
            config.requerido.via ||
            config.requerido.para
              ? '*'
              : ''}
          </Typography>
        </Box>

        <Box mt={2}>
          <AlertCustomV2
            mensaje={
              <Box>
                <Typography>
                  El siguiente <strong>flujo de aprobación</strong> será
                  utilizado para revisar, aprobar y finalmente generar el CITE
                  del documento.
                </Typography>
                <Typography sx={{ mt: 2 }}>
                  Esta información NO será visible en el PDF del documento
                  final.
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
                  <Typography fontWeight={500}>
                    Para {config.requerido.para ? '*' : ''}
                  </Typography>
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
                  <Typography fontWeight={500}>
                    Via {config.requerido.via ? '*' : ''}
                  </Typography>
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
                  <Typography fontWeight={500}>
                    De {config.requerido.de ? '*' : ''}
                  </Typography>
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
      </Box>
    </>
  )
}
