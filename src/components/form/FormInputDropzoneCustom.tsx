import {
  Box,
  FormControl,
  FormHelperText,
  InputLabel,
  Typography,
} from '@mui/material'
import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  RegisterOptions,
} from 'react-hook-form'
import { DropzoneCustom } from '../archivos/DropzoneCustom'

export interface Props<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  variant?: 'standard' | 'outlined' | 'filled'
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  multiple?: boolean
  necesitaToken?: boolean
  tipoPermitido?: 'pdf' | 'png' | 'csv'
  tamanioMaximoBytes?: number
  dimensiones?: string
  maxFiles?: number
  ocultarLabelCantidadMaxima?: boolean
  ocultarLabelTamanioMaximo?: boolean
  archivosConError?: (value: number) => void
  setLoading?: (estado: boolean) => void
  origen: 'ventanilla' | 'ventanilla-digital' | 'funcionario'
}

export const FormInputDropzoneCustom = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  variant = 'standard',
  multiple,
  rules,
  disabled,
  necesitaToken = true,
  tipoPermitido = 'pdf',
  tamanioMaximoBytes,
  dimensiones,
  maxFiles,
  ocultarLabelCantidadMaxima,
  ocultarLabelTamanioMaximo,
  archivosConError,
  setLoading,
  origen,
}: Props<TFieldValues, TName>) => {
  const armarAccept = (): { [key: string]: string[] } => {
    switch (tipoPermitido) {
      case 'pdf':
        return { 'application/pdf': ['.pdf'] }
      case 'png':
        return { 'image/png': ['.png'] }
      case 'csv':
        return { 'text/csv': ['.csv'] }
      default:
        return {}
    }
  }

  let accept = armarAccept()

  return (
    <Box>
      {variant !== 'standard' && label && (
        <InputLabel htmlFor={id} sx={{ whiteSpace: 'wrap', pb: 1 }}>
          <Typography
            variant={'subtitle2'}
            sx={{
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
            }}
          >
            {rules?.required ? `${label} *` : label}
          </Typography>
        </InputLabel>
      )}
      {variant === 'standard' && label && (
        <InputLabel id={`form-input-dropzone-${name}`} sx={{ pb: 1 }}>
          {rules?.required ? `${label} *` : label}
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field, fieldState: { error } }) => (
          <>
            <FormControl variant={variant} fullWidth error={!!error}>
              <DropzoneCustom
                origen={origen}
                value={field.value}
                onChange={(value: string) => {
                  field.onChange(value)
                  const archivos = JSON.parse(value) as Array<{
                    id: string
                    estado: string
                  }>
                  const filter = archivos.filter((x) => x.estado === 'error')
                  if (archivosConError) archivosConError(filter.length)
                }}
                id={id}
                necesitaToken={necesitaToken}
                tipoPermitido={tipoPermitido}
                disabled={disabled}
                variant={variant}
                multiple={multiple}
                error={error?.message}
                accept={accept}
                maxSize={tamanioMaximoBytes}
                dimensiones={dimensiones}
                maxFiles={maxFiles}
                ocultarLabelCantidadMaxima={ocultarLabelCantidadMaxima}
                ocultarLabelTamanioMaximo={ocultarLabelTamanioMaximo}
                setLoading={setLoading}
              />
              {!!error && (
                <FormHelperText error sx={{ mx: 0 }}>
                  {error?.message}
                </FormHelperText>
              )}
            </FormControl>
          </>
        )}
      />
    </Box>
  )
}
