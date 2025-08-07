import React, { useRef } from 'react'
import {
  AnulacionDocumentoConfigType,
  AnulacionDocumentoValorType,
} from './types'
import { Box, Button, Grid, Typography, useTheme } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { useFormContext } from 'react-hook-form'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { Icono } from '@/components/Icono'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import {
  BuscarReferenciasFormDialog,
  BuscarReferenciasRef,
} from '../referencia/BuscarReferenciasFormDialog'
import { Constantes } from '@/config/Constantes'
import { optionType } from '@/components/form'

type Props = RenderFormProps<
  AnulacionDocumentoConfigType,
  AnulacionDocumentoValorType,
  unknown
>

export function AnulacionDocumentoForm({ config, name, disabled }: Props) {
  const theme = useTheme()
  const { setValue, watch } = useFormContext<DocumentoForm>()
  const valor = watch(`doc.valores.${name}`) as
    | AnulacionDocumentoValorType
    | undefined

  const buscarReferenciasRef = useRef<BuscarReferenciasRef>(null)

  const handleChangeValue = (marcados: optionType[]) => {
    const nuevoValor: AnulacionDocumentoValorType = {
      items: marcados.map((item) => {
        return {
          idDocumento: item.value,
          cite: item.label,
          asunto: item.subtitle || '',
        }
      }),
    }
    setValue(`doc.valores.${name}`, nuevoValor)
  }

  return (
    <>
      <Box id={`${ItemName.anulacionDocumento}-form`}>
        <Box
          py={2}
          px={2}
          border={`solid ${theme.palette.divider} 1px`}
          borderRadius={2}
        >
          <AlertCustomV2
            mensaje={
              <Box>
                {config.multiple && (
                  <Typography>
                    Los <strong>documentos</strong> seleccionados a continuación
                    serán anulados inmediatamente después de que este documento
                    haya sido revisado y aprobado por todos los participantes
                    del proceso de aprobación.
                  </Typography>
                )}
                {!config.multiple && (
                  <Typography>
                    El <strong>documento</strong> seleccionado a continuación
                    será anulado inmediatamente después de que este documento
                    haya sido revisado y aprobado por todos los participantes
                    del proceso de aprobación.
                  </Typography>
                )}
              </Box>
            }
            variant="info"
          />

          <Box mt={2}>
            <Button
              variant="text"
              color="inherit"
              disabled={disabled}
              onClick={() => {
                buscarReferenciasRef.current?.open({
                  data: {
                    cite: (valor?.items || []).map((item) => {
                      return {
                        key: item.idDocumento,
                        label: item.cite,
                        value: item.idDocumento,
                        subtitle: item.asunto,
                      }
                    }),
                  },
                  onComplete: (data) => {
                    handleChangeValue(data.cite)
                  },
                })
              }}
              startIcon={<Icono color="inherit">article</Icono>}
              endIcon={
                (valor?.items || []).length > 0 && (
                  <Icono color="success">check</Icono>
                )
              }
            >
              {config.multiple
                ? 'Seleccionar documento(s)'
                : 'Seleccionar documento'}
            </Button>
          </Box>

          {(valor?.items || []).map((doc, docIndex) => {
            return (
              <Box
                key={docIndex}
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
                      <Typography>Documento a anular</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={12} md={12}>
                    <Box p={1}>
                      <Typography color={'primary'}>CITE</Typography>
                      <Typography fontWeight={500}>{doc.cite}</Typography>
                      <Typography color={'primary'}>Asunto</Typography>
                      <Typography>{doc.asunto}</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            )
          })}
        </Box>
        <BuscarReferenciasFormDialog
          ref={buscarReferenciasRef}
          multiple={config.multiple}
          urlConsulta={`${Constantes.baseUrl}/componentes/anulacion-documento/documentos`}
        />
      </Box>
    </>
  )
}
