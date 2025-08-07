import { Icono } from '@/components/Icono'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import {
  Box,
  Button,
  CardActionArea,
  Checkbox,
  CircularProgress,
  Collapse,
  FormControlLabel,
  Menu,
  MenuItem,
  Slide,
  Theme,
  Typography,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { FormInputText } from '@/components/form'
import { imprimir } from '@/utils/imprimir'
import {
  FormInputAutocompleteEtiquetas,
  optionEtiquetaType,
} from '@/components/form/FormInputAutocompleteEtiquetas'
import { obtenerColorTexto } from '@/components/seleccionarColor/SeleccionarColor'
import { useEffect, useState } from 'react'
import {
  obtenerColorAleatorio,
  SeleccionarColorSimple,
} from '@/components/seleccionarColor/SeleccionarColorSimple'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { useAlerts } from '@/hooks'
import dynamic from 'next/dynamic'
import { EtiquetaLabel } from '@/app/admin/(correspondencia)/(funcionario)/hojas-ruta/ui/EtiquetaLabel'
const SeleccionarColor = dynamic(
  () => import('@/components/seleccionarColor/SeleccionarColor'),
  {
    ssr: false,
    loading: () => (
      <div style={{ width: '100%', height: '100%', padding: 2 }}>
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: (theme) => theme.palette.divider,
          }}
        >
          <CircularProgress size={20} sx={{ mr: 1, color: 'primary' }} />
          <Typography>Cargando</Typography>
        </Box>
      </div>
    ),
  }
)

export type AddEditEtiquetaType = {
  idEtiquetaPadre?: string
  id?: string
  nombre: string
  color: string
}

type FormAddEditEtiquetaType = {
  etiquetaPadre?: optionEtiquetaType | null
  colorPadre?: string
  id: string
  titulo: string
  color: string
  colorTexto: string
}
type Props = {
  options: optionEtiquetaType[]
  etiqueta?: { titulo?: string; color?: string; id?: string }
  etiquetaPadre?: { titulo?: string; color?: string; id?: string }
  tipo: 'ADICIONAR' | 'MODIFICAR' | 'NUEVO'
  loading: boolean
  theme: Theme
  accionCorrectaAdicionar: (value: AddEditEtiquetaType) => void
  accionCorrectaModificar: (value: AddEditEtiquetaType) => void
  accionCorrectaNuevo: (value: AddEditEtiquetaType) => void
  accionCancelar: () => void
}

export const AddEditEtiqueta = ({
  tipo,
  loading,
  theme,
  etiqueta,
  options,
  etiquetaPadre,
  accionCancelar,
  accionCorrectaAdicionar,
  accionCorrectaModificar,
  accionCorrectaNuevo,
}: Props) => {
  const { handleSubmit, control, formState, setValue, watch } =
    useForm<FormAddEditEtiquetaType>({
      defaultValues: {
        etiquetaPadre:
          etiquetaPadre && etiquetaPadre.id
            ? {
                key: etiquetaPadre.id || '',
                label: etiquetaPadre.titulo || '',
                value: etiquetaPadre.id || '',
                color: etiquetaPadre.color || '',
              }
            : null,
        id: etiqueta?.id || '',
        titulo: etiqueta?.titulo || '',
        color: etiqueta?.color || obtenerColorAleatorio(),
        colorTexto: etiqueta?.color ? obtenerColorTexto(etiqueta?.color) : '',
      },
    })

  const { Alerta } = useAlerts()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [timeOutSlide, setTimeOutSlide] = useState<number>(0)
  const [isChecked, setIsChecked] = useState<boolean>(
    etiquetaPadre?.id ? true : false
  )
  const [modalAccion, setModalAccion] = useState(false)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIsChecked(event.target.checked)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const accionCorrecta = (input: FormAddEditEtiquetaType) => {
    if (!input.color) {
      Alerta({
        mensaje: 'Selecciones un color para la etiqueta',
        variant: 'warning',
      })
      return
    }
    const value = {
      idEtiquetaPadre: isChecked ? input.etiquetaPadre?.value : undefined,
      id: input.id,
      color: input.color,
      nombre: input.titulo,
    }
    if (tipo === 'ADICIONAR') {
      accionCorrectaAdicionar(value)
    }

    if (tipo === 'MODIFICAR') {
      accionCorrectaModificar(value)
    }

    if (tipo === 'NUEVO') {
      accionCorrectaNuevo(value)
    }
  }
  const cambiarSlide = (value: boolean) => {
    setTimeOutSlide(500)
    setModalAccion(value)
  }

  const handleColorChange = (value: { color: string; colorTexto: string }) => {
    setValue('color', value.color)
    setValue('colorTexto', value.colorTexto)
  }

  const colorWatch = watch('color')
  const tituloWatch = watch('titulo')
  const etiquetaPadreWatch = watch('etiquetaPadre')
  const idDisable = watch('id')

  useEffect(() => {
    if (!isChecked && !etiquetaPadre?.id) {
      setValue('etiquetaPadre', null)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isChecked])

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
        height: { xs: '100%', sm: modalAccion ? '370px' : '270px' },
      }}
    >
      <Slide in={!modalAccion} timeout={timeOutSlide} direction="right">
        <Box
          sx={{
            position: 'absolute',
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              p: 2,
              flexGrow: 1,
              overflow: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <Box
              sx={{
                py: { xs: 1, sm: 0 },
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  width: '100%',
                }}
              >
                <FormInputText
                  id={'titulo'}
                  control={control}
                  name={'titulo'}
                  label="Nombre de la etiqueta: "
                  placeholder="Ejemplo: Capacitación"
                  disabled={loading}
                  rules={{
                    required: 'Este campo es requerido',
                    validate: (value) => {
                      if (!value.trim()) {
                        return 'El nombre no puede contener solo espacios en blanco'
                      }
                      const regex = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ. -]*$/
                      if (!regex.test(value)) {
                        return 'El nombre solo puede contener letras, números, puntos y guiones'
                      }

                      return true
                    },
                    minLength: {
                      value: 3,
                      message: 'Mínimo 3 caracteres',
                    },
                    maxLength: {
                      value: 30,
                      message: 'Máximo 30 caracteres',
                    },
                  }}
                />
              </Box>
              <TooltipCustom title={'Cambiar color'}>
                <CardActionArea
                  sx={{
                    ml: 2,
                    py: 0.5,
                    height: '100%',
                    borderRadius: 2,
                    width: '70px',
                    maxHeight: '60px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `1px  solid ${theme.palette.divider}`,
                    bgcolor: colorWatch,
                  }}
                  onClick={handleClick}
                >
                  <Icono
                    fontSize={'large'}
                    sx={{
                      color: theme.palette.getContrastText(colorWatch),
                      fontWeight: 400,
                    }}
                  >
                    palette
                  </Icono>
                </CardActionArea>
              </TooltipCustom>
            </Box>
            <Menu
              id={'seleccionar-color'}
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{
                sx: {
                  border: `1px solid ${theme.palette.divider}`,
                  borderColor: theme.palette.divider,
                  borderRadius: 2,
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  width: '250px',
                  m: 1,
                  p: 1,
                  pb: 2,
                  borderBottom: `1px solid ${theme.palette.divider}`,
                }}
              >
                <SeleccionarColorSimple
                  color={colorWatch}
                  onchange={(value) => {
                    handleClose()
                    handleColorChange(value)
                  }}
                />
              </Box>
              <MenuItem
                onClick={() => {
                  handleClose()
                  cambiarSlide(true)
                }}
              >
                <Typography>Agregar color personalizado</Typography>
              </MenuItem>
            </Menu>

            <Box display={'flex'}>
              <Typography sx={{ mr: 1 }}>Vista previa</Typography>

              <EtiquetaLabel
                ocultarTooltip
                color={colorWatch}
                nombre={tituloWatch || 'Vista previa etiqueta'}
              />
            </Box>

            {!(tipo === 'ADICIONAR' && !etiquetaPadre?.id) && (
              <Box width={'100%'} py={{ xs: 1, sm: 0 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      disabled={loading || tipo === 'ADICIONAR'}
                      checked={isChecked}
                      onChange={handleCheckboxChange}
                      color="primary"
                      sx={{
                        px: 1,
                        py: 0,
                        '& .MuiSvgIcon-root': { fontSize: 20 },
                        m: 0,
                      }}
                    />
                  }
                  label="Asociar a etiqueta ya existente"
                />
                <Collapse in={isChecked}>
                  <FormInputAutocompleteEtiquetas
                    idDisable={idDisable}
                    id={'etiquetaPadre'}
                    loading={loading}
                    control={control}
                    name={'etiquetaPadre'}
                    placeholder="Seleccione etiqueta superior"
                    disabled={loading || tipo === 'ADICIONAR'}
                    options={options}
                    onChange={(keys: any) => {
                      if (keys) {
                        imprimir('key seleccionado: ')
                      }
                    }}
                  />
                  {!etiquetaPadreWatch && (
                    <Typography variant={'caption'} color={'error'}>
                      Este campo es requerido
                    </Typography>
                  )}
                </Collapse>
              </Box>
            )}
          </Box>
          <ProgresoLineal mostrar={loading} />
          <Box
            sx={{
              display: 'flex',
              flexShrink: 0,
              borderTop: `1px solid ${theme.palette.divider}`,
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
            }}
          >
            <Button
              id={`cancelar-etiqueta-${etiqueta?.id}`}
              variant={'outlined'}
              disabled={loading}
              sx={{ mr: 1, my: 1 }}
              size={'small'}
              onClick={accionCancelar}
              startIcon={<Icono color="inherit">close</Icono>}
            >
              <Typography noWrap>CANCELAR</Typography>
            </Button>

            <Button
              id={`id-guardar-${tipo}-${etiqueta?.id}`}
              variant={'contained'}
              disabled={
                loading ||
                formState.isSubmitting ||
                (isChecked && !etiquetaPadreWatch)
              }
              sx={{ mr: 1, my: 1 }}
              size={'small'}
              onClick={handleSubmit(accionCorrecta)}
              startIcon={<Icono color="inherit">check</Icono>}
            >
              <Typography noWrap>GUARDAR</Typography>
            </Button>
          </Box>
        </Box>
      </Slide>
      <Slide in={modalAccion} timeout={timeOutSlide} direction="left">
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        >
          {timeOutSlide > 0 && (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  overflow: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  px: { xs: 0, sm: 3 },
                }}
              >
                <SeleccionarColor
                  color={colorWatch}
                  onchange={(value) => {
                    handleClose()
                    handleColorChange(value)
                  }}
                />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexShrink: 0,
                  borderTop: `1px solid ${theme.palette.divider}`,
                  flexWrap: 'wrap',
                  p: 1,
                }}
              >
                <EtiquetaLabel
                  ocultarTooltip
                  color={colorWatch}
                  nombre="Vista previa etiqueta"
                />

                <Button
                  id={`id-aceptar-${tipo}-${etiqueta?.id}`}
                  variant={'contained'}
                  sx={{ ml: 'auto' }}
                  size={'small'}
                  onClick={() => cambiarSlide(false)}
                  startIcon={<Icono color="inherit">arrow_back_ios</Icono>}
                >
                  <Typography noWrap>ACEPTAR</Typography>
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Slide>
    </Box>
  )
}
