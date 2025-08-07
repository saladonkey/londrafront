import React, { useRef } from 'react'
import { ReferenciaValorType } from './types'
import { alpha, Box, Button, Grid, Typography, useTheme } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { useFormContext } from 'react-hook-form'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import {
  BuscarReferenciasFormDialog,
  BuscarReferenciasRef,
} from './BuscarReferenciasFormDialog'
import { Icono } from '@/components/Icono'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { CiteDocumento } from '@/components/cite-documento/CiteDocumento'
import { optionType } from '@/components/form'
import { Constantes } from '@/config/Constantes'
import {
  AgregarReferenciasEnLoteFormDialog,
  AgregarReferenciasEnLoteRef,
} from './AgregarReferenciasEnLoteFormDialog'

type Props = RenderFormProps<unknown, ReferenciaValorType, unknown>

export function ReferenciaForm({ name, disabled }: Props) {
  const { setValue, watch } = useFormContext<DocumentoForm>()
  const valor = watch(`doc.valores.${name}`) as ReferenciaValorType | undefined

  const buscarReferenciasRef = useRef<BuscarReferenciasRef>(null)
  const agregarReferenciasLoteRef = useRef<AgregarReferenciasEnLoteRef>(null)
  const theme = useTheme()

  const handleChangeValue = (marcados: optionType[]) => {
    const nuevoValor: ReferenciaValorType = {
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
    <Box id={`${ItemName.referencia}-form`}>
      <Box
        py={2}
        px={2}
        border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
        borderRadius={2}
      >
        <Box>
          <AlertCustomV2
            mensaje={
              <Box>
                <Typography>
                  En esta sección puede referenciar uno o varios{' '}
                  <strong>documentos</strong> a través de su CITE.
                </Typography>
              </Box>
            }
            variant="info"
          />
        </Box>

        <Box mt={2} gap={2} display={'flex'}>
          <Button
            variant="outlined"
            size="small"
            sx={{ border: `solid ${alpha(theme.palette.divider, 0.3)} 1px` }}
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
            startIcon={<Icono color="inherit">add</Icono>}
          >
            Referencia(s)
          </Button>

          <Button
            variant="outlined"
            size="small"
            sx={{ border: `solid ${alpha(theme.palette.divider, 0.3)} 1px` }}
            color="inherit"
            disabled={disabled}
            onClick={() => {
              agregarReferenciasLoteRef.current?.open({
                data: {
                  cite: (valor?.items || []).map((item) => {
                    return {
                      key: item.idDocumento,
                      label: item.cite,
                      value: item.idDocumento,
                      subtitle: item.asunto,
                    }
                  }),
                  textoCite: null,
                },
                onComplete: (data) => {
                  handleChangeValue(data.cite)
                },
              })
            }}
            startIcon={<Icono color="inherit">checklist</Icono>}
          >
            Agregar en lote
          </Button>
        </Box>

        {valor?.items && valor.items.length > 0 && (
          <Box mt={2}>
            <Grid container columnSpacing={2} alignItems={'start'}>
              <Grid xs={12} item sm>
                <Box display={'flex'} flexDirection={'column'}>
                  {valor.items.map((ref) => {
                    return (
                      <React.Fragment key={ref.idDocumento}>
                        <CiteDocumento
                          id={ref.idDocumento}
                          cite={ref.cite}
                          asunto={ref.asunto}
                        />
                      </React.Fragment>
                    )
                  })}
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}
      </Box>
      <BuscarReferenciasFormDialog
        ref={buscarReferenciasRef}
        urlConsulta={`${Constantes.baseUrl}/componentes/referencia/documentos`}
      />
      <AgregarReferenciasEnLoteFormDialog
        ref={agregarReferenciasLoteRef}
        urlConsulta={`${Constantes.baseUrl}/componentes/referencia/documentos`}
      />
    </Box>
  )
}
