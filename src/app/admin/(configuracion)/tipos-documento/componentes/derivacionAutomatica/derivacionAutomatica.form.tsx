import React, { useRef } from 'react'
import {
  DerivacionAutomaticaConfigType,
  DerivacionAutomaticaParamsType,
  DerivacionAutomaticaValorType,
} from './types'
import {
  alpha,
  Box,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Grid,
  Typography,
  useTheme,
} from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { useController, useFormContext } from 'react-hook-form'
import { DerivacionItem } from '@/types/hojaRutaTypes'
import dayjs from 'dayjs'
import {
  DerivarRef,
  FormDialogDerivar,
} from '@/app/admin/(correspondencia)/(compartidos)/visor-hoja-ruta/paneles/ui/FormDialogDerivar'
import { useAuth } from '@/context/AuthProvider'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { Icono } from '@/components/Icono'
import { FlujoAprobacionInvisibleValorType } from '../flujoAprobacionInvisible/types'
import { FlujoAprobacionValorType } from '../flujoAprobacion/types'

type Props = RenderFormProps<
  DerivacionAutomaticaConfigType,
  DerivacionAutomaticaValorType,
  DerivacionAutomaticaParamsType
>

export function DerivacionAutomaticaForm({ name, disabled, params }: Props) {
  const theme = useTheme()
  const { participanteSeleccionado } = useAuth()
  const derivarRef = useRef<DerivarRef>(null)
  const { watch, setValue, control } = useFormContext<DocumentoForm>()

  const valorDerivarA = watch(`doc.valores.${name}.derivarA`) as
    | DerivacionItem[]
    | undefined

  const { field: fieldDerivacionAutomatica } = useController({
    name: `doc.valores.${name}.derivacionAutomatica`,
    control,
  })

  const todosValoresWatch = watch(`doc.valores`)

  const handleChangeDestinatario = (value: DerivacionItem[]) => {
    setValue(`doc.valores.${name}.derivarA`, value as never)
  }

  const seleccionarParaPorDefecto = () => {
    const flujoAprobacionName = todosValoresWatch
      ? Object.keys(todosValoresWatch).find((valKey) =>
          valKey.startsWith('flujoAprobacion_')
        )
      : undefined
    const flujoAprobacionInvisibleName = todosValoresWatch
      ? Object.keys(todosValoresWatch).find((valKey) =>
          valKey.startsWith('flujoAprobacionInvisible_')
        )
      : undefined

    const flujoAprobacionInvisible =
      flujoAprobacionInvisibleName && todosValoresWatch
        ? (todosValoresWatch[
            flujoAprobacionInvisibleName
          ] as FlujoAprobacionInvisibleValorType)
        : undefined
    const flujoAprobacion =
      flujoAprobacionName && todosValoresWatch
        ? (todosValoresWatch[flujoAprobacionName] as FlujoAprobacionValorType)
        : undefined

    if (flujoAprobacionInvisibleName) {
      const todosParas = flujoAprobacionInvisible?.para || []
      handleChangeDestinatario(
        todosParas.map((itemPara, itemParaIndex) => {
          return {
            destinatario: itemPara,
            tipoDerivacion: itemParaIndex === 0 ? 'ORIGINAL' : 'COPIA',
            proveido: 'Para su conocimiento',
            prioridad: 'NORMAL',
          }
        })
      )
    } else if (flujoAprobacion) {
      const todosParas = flujoAprobacion?.para || []
      handleChangeDestinatario(
        todosParas.map((itemPara, itemParaIndex) => {
          return {
            destinatario: itemPara,
            tipoDerivacion: itemParaIndex === 0 ? 'ORIGINAL' : 'COPIA',
            proveido: 'Para su conocimiento',
            prioridad: 'NORMAL',
          }
        })
      )
    }
  }

  return (
    <Box id={`${ItemName.derivacionAutomatica}-form`}>
      <Box
        py={2}
        px={2}
        border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
        borderRadius={2}
      >
        <Box display={'flex'} alignItems={'center'}>
          <Typography fontWeight={500}>
            Derivar hoja de ruta automáticamente
          </Typography>
          <Checkbox
            id={`${name}-derivar_automaticamente`}
            checked={fieldDerivacionAutomatica.value}
            disabled={disabled}
            onChange={(e, newCheck) => {
              fieldDerivacionAutomatica.onChange(newCheck)
              if (!newCheck) handleChangeDestinatario([])
              if (newCheck && (!valorDerivarA || valorDerivarA.length === 0)) {
                seleccionarParaPorDefecto()
              }
            }}
          />
        </Box>

        <Collapse in={fieldDerivacionAutomatica.value}>
          <Box mt={2}>
            <AlertCustomV2
              mensaje={
                <Box>
                  <Typography>
                    La <strong>hoja de ruta</strong> a la que pertenece este
                    documento <strong>será derivada automáticamente</strong> a
                    uno o varios destinatarios después de que este documento
                    haya sido revisado y aprobado por todos los participantes
                    del proceso de aprobación.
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
            <Button
              variant="outlined"
              size="small"
              sx={{ border: `solid ${alpha(theme.palette.divider, 0.3)} 1px` }}
              color="inherit"
              disabled={disabled}
              onClick={() => {
                if (!participanteSeleccionado) return
                derivarRef.current?.open({
                  listaDestinatarios: params?.destinatarios,
                  listaProveidos: params?.proveidos,
                  listaPrioridades: params?.prioridades,
                  subtitulo: 'Seleccionar destinatario(s)',
                  titulo: 'Derivación automática',
                  iconoTitulo: 'person',
                  iconoBotonEnviar: 'check',
                  labelBotonEnviar: 'Aceptar',
                  datosIniciales: {
                    derivaciones: valorDerivarA || [],
                    idTipoParticipante: participanteSeleccionado.id,
                    referencias: [],
                  },
                  onAceptarClick: async (datosForm) => {
                    handleChangeDestinatario(datosForm.derivaciones)
                    return await Promise.resolve(true)
                  },
                })
              }}
              startIcon={<Icono color="inherit">add</Icono>}
            >
              Destinatario(s)
            </Button>
          </Box>

          {(valorDerivarA || []).map((der, derIndex) => {
            const esOriginal = der.tipoDerivacion === 'ORIGINAL'
            return (
              <Box
                key={derIndex}
                mt={2}
                sx={{
                  border: `solid ${theme.palette.divider} 1px`,
                  borderRadius: 2,
                }}
              >
                <Grid container columnSpacing={2} alignItems={'start'}>
                  <Grid item xs={12} sm={12} md={12}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: '8px 8px 0 0',
                        padding: 1,
                        bgcolor: theme.palette.background.default,
                        color: theme.palette.getContrastText(
                          theme.palette.background.default
                        ),
                      }}
                    >
                      {esOriginal && (
                        <>
                          <Typography>Hoja de ruta </Typography>
                          <Chip
                            sx={{ ml: 1 }}
                            color={'primary'}
                            label={der.tipoDerivacion}
                            size="small"
                          />
                        </>
                      )}
                      {!esOriginal && (
                        <>
                          <Typography>Hoja de ruta </Typography>
                          <Chip
                            sx={{ ml: 1 }}
                            color={'default'}
                            label={der.tipoDerivacion}
                            size="small"
                          />
                        </>
                      )}
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={12} md={6}>
                    <Box p={1}>
                      <Typography color={'primary'}>Se derivará a</Typography>
                      <Typography fontWeight={500}>
                        {der.destinatario?.nombre}
                      </Typography>
                      <Typography>
                        {der.destinatario?.titulo}
                        {der.destinatario?.cargoInterino ? ' (AI)' : ''}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={12} md={3}>
                    <Box p={1}>
                      <Typography color={'primary'}>Prioridad</Typography>
                      <Typography>{der.prioridad}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={12} md={3}>
                    <Box p={1}>
                      <Typography color={'primary'}>
                        Plazo de atención
                      </Typography>
                      <Typography>
                        {der.plazoAtencion
                          ? dayjs(der.plazoAtencion).format('DD/MM/YYYY')
                          : 'Sin fecha limite'}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={12} md={12}>
                    <Box p={1}>
                      <Typography color={'primary'}>Proveído</Typography>
                      <Typography>{der.proveido}</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            )
          })}
        </Collapse>
      </Box>
      <FormDialogDerivar ref={derivarRef} />
    </Box>
  )
}
