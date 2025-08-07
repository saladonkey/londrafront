import React, { useState } from 'react'
import { ArchivoAdjuntoConfigType, ArchivoAdjuntoValorType } from './types'
import { Box, Typography } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { useController, useFormContext } from 'react-hook-form'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { DropzoneCustom } from '@/components/archivos/DropzoneCustom'

type Props = RenderFormProps<
  ArchivoAdjuntoConfigType,
  ArchivoAdjuntoValorType,
  unknown
>

export function ArchivoAdjuntoForm({ name, config, disabled }: Props) {
  const [archivosConError, setArchivosConError] = useState(0)
  const { control, setValue, watch, setError, clearErrors } =
    useFormContext<DocumentoForm>()
  const { field: fieldArchivos } = useController({
    name: `doc.valores.${name}.archivos`,
    control,
  })

  const handleChangeArchivos = (value: string) => {
    setValue(`doc.valores.${name}.archivos`, JSON.parse(value) as never)
  }

  const idDocumento = watch('doc.id')
  const idPlantilla = watch('doc.plantilla.id')

  return (
    <Box id={`${ItemName.archivoAdjunto}-form`}>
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
          id={`${name}-archivos`}
          multiple
          value={JSON.stringify(fieldArchivos.value || [])}
          onChange={(value: string) => {
            handleChangeArchivos(value)
            const archivos = JSON.parse(value) as Array<{
              id: string
              estado: string
            }>
            const filter = archivos.filter((x) => x.estado === 'error')

            // AGREGAMOS EL ERROR EN EL FORMULARIO
            if (filter.length > 0) {
              setError(
                `doc.valores.${name}.archivos`,
                {
                  type: 'archivosConError',
                  message: 'Archivos con error',
                },
                {
                  shouldFocus: true,
                }
              )
            } else {
              clearErrors(`doc.valores.${name}.archivos`)
            }

            setArchivosConError(filter.length)
          }}
          disabled={disabled}
          tipoPermitido={'pdf'}
          maxFiles={Number(config.cantidad)}
          maxSize={Number(config.tamanioMaximoBytes)}
          ocultarLabelCantidadMaxima={config.ocultarLabelCantidadMaxima}
          ocultarLabelTamanioMaximo={config.ocultarLabelTamanioMaximo}
          variant="outlined"
          accept={{ 'application/pdf': ['.pdf'] }}
          necesitaToken={true}
          documento={idDocumento !== '0' ? idDocumento : undefined}
          plantilla={idPlantilla}
        />
      </Box>
      {archivosConError > 0 && (
        <Typography color="error" variant={'caption'}>
          Limpia{' '}
          {archivosConError === 1
            ? 'el archivo erróneo'
            : 'los archivos erróneos'}{' '}
          antes de guardar el documento.
        </Typography>
      )}
    </Box>
  )
}
