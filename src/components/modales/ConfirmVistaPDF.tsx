import {
  ReactElement,
  Ref,
  forwardRef,
  useImperativeHandle,
  useState,
} from 'react'
import { AlertDialog } from './AlertDialog'
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Grid,
  Skeleton,
  Typography,
  useTheme,
} from '@mui/material'
import { TooltipOverflow } from '../tooltip/TooltipOverflow'
import { Icono } from '../Icono'
import { sesionPeticionDatosPDF } from '@/utils/consultas'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { CustomDialog } from './CustomDialog'
import { TextoTruncado } from '../etiquetaContenido/TextoTruncado'
import dynamic from 'next/dynamic'

const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

export type ConfirmOptions = {
  onAccept?: () => Promise<void>
  onCancel?: () => void
  title?: string
  message?: string | ReactElement
  acceptLabel?: string
  cancelLabel?: string
  acceptIcon?: string
  cancelIcon?: string
}

export type ConfirmRef = {
  open: (data: {
    options: ConfirmOptions
    idPlantilla?: string
    typeAlert: 'alerta' | 'vistaPDF' | null
    archivo?: { base64: string; nombre?: string; id?: string }
  }) => void
}

type ConfirmProps = {
  title?: string
  message?: string | ReactElement
  acceptLabel?: string
  cancelLabel?: string
  acceptIcon?: string
  cancelIcon?: string
}

const ConfirmVistaPDFComponent = (
  props: ConfirmProps,
  ref: Ref<ConfirmRef>
) => {
  const { title, message, acceptLabel, cancelLabel, acceptIcon, cancelIcon } =
    props
  const [loading, setLoading] = useState<boolean>(false)
  const [loadingArchivo, setLoadingArchivo] = useState<boolean>(false)
  const [open, setOpen] = useState<boolean>(false)
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions>({})
  const [typeAlert, setTypeAlert] = useState<'alerta' | 'vistaPDF' | null>(null)

  const theme = useTheme()
  const [archivo, setArchivo] = useState<{
    base64: string
    nombre?: string
    id?: string
  } | null>(null)

  const handleAceptar = () => {
    if (loading) return
    if (confirmOptions.onAccept) {
      setLoading(true)
      confirmOptions.onAccept().finally(() => {
        setLoading(false)
        setOpen(false)
      })
      return
    }
    setOpen(false)
  }

  const handleCancelar = () => {
    if (loading) return
    if (confirmOptions.onCancel) {
      setLoading(true)
      confirmOptions.onCancel()
      setLoading(false)
      setOpen(false)
      return
    }
    setArchivo(null)
    setOpen(false)
    setTypeAlert(null)
  }

  const refHandler: () => ConfirmRef = () => ({
    open: ({ options, typeAlert, archivo, idPlantilla }) => {
      setTypeAlert(typeAlert)
      if (typeAlert === 'vistaPDF') {
        if (idPlantilla) obtenerPDF(idPlantilla)
        if (archivo) setArchivo(archivo)
      }
      setConfirmOptions(options)
      setOpen(true)
    },
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, refHandler, [])

  const obtenerPDF = async (idPlantilla: string) => {
    setLoadingArchivo(true)
    const { esCorrecto, datos } = await sesionPeticionDatosPDF({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/${idPlantilla}/pdf`,
      formatoRespuesta: 'base64',
      tipo: 'post',
    })
    imprimir(datos)
    if (esCorrecto && datos?.base64)
      setArchivo({
        id: idPlantilla,
        base64: datos.base64,
        nombre: 'plantilla.pdf',
      })
    setLoadingArchivo(false)
    return
  }
  return (
    <>
      {typeAlert === 'vistaPDF' && (
        <CustomDialog
          isOpen={open}
          handleClose={handleCancelar}
          title={confirmOptions.title || title || 'Alerta'}
          maxWidth="md"
          icon="send"
        >
          <DialogContent>
            <Box
              sx={{
                height: 'calc(100vh - 350px)',
                width: '100%',
              }}
            >
              {loadingArchivo ? (
                <Box position="relative" width="100%" height="100%">
                  <Skeleton variant="rectangular" width="100%" height="100%" />
                  <Box
                    position="absolute"
                    top="50%"
                    left="50%"
                    sx={{ transform: 'translate(-50%, -50%)', zIndex: 1 }}
                  >
                    <TextoTruncado
                      text="Cargando archivo..."
                      contenidoLineas={1}
                    />
                  </Box>
                </Box>
              ) : archivo ? (
                <PdfPreviewReact
                  fileBase64={archivo}
                  bgcolor={
                    theme.palette.mode === 'dark'
                      ? theme.palette.background.default
                      : theme.palette.grey[200]
                  }
                  autoajustable
                  ajusteCompleto
                />
              ) : (
                <>No se puede mostrar el documento PDF </>
              )}
            </Box>
          </DialogContent>
          <Box sx={{ px: 3, py: 2 }}>
            <Typography component={'span'}>
              {confirmOptions.message || message}
            </Typography>
          </Box>
          <DialogActions>
            <Box width={'100%'} display={'flex'} justifyContent={'right'} p={2}>
              <Button
                disabled={loading}
                onClick={handleCancelar}
                variant="outlined"
                sx={{ mr: 1 }}
                startIcon={
                  <Icono color="inherit">
                    {cancelIcon || confirmOptions.cancelIcon || 'close'}
                  </Icono>
                }
              >
                {cancelLabel || confirmOptions.cancelLabel || 'NO'}
              </Button>
              <Button
                disabled={loading}
                variant="contained"
                onClick={handleAceptar}
                startIcon={
                  <Icono color="inherit">
                    {acceptIcon || confirmOptions.acceptIcon || 'check'}
                  </Icono>
                }
              >
                {acceptLabel || confirmOptions.acceptLabel || 'SÍ, CONTINUAR'}
              </Button>
            </Box>
          </DialogActions>
        </CustomDialog>
      )}
      {typeAlert === 'alerta' && (
        <AlertDialog
          isOpen={open}
          titulo={
            <TooltipOverflow
              textVariant="h6"
              text={confirmOptions.title || title || 'Alerta'}
            />
          }
          texto={confirmOptions.message || message}
          icono="reply"
        >
          <Grid container p={2}>
            <Grid item xs={12}>
              <Box width={'100%'} display={'flex'} justifyContent={'right'}>
                <Button
                  disabled={loading}
                  onClick={handleCancelar}
                  variant="outlined"
                  sx={{ mr: 1 }}
                  startIcon={
                    <Icono color="inherit">
                      {cancelIcon || confirmOptions.cancelIcon || 'close'}
                    </Icono>
                  }
                >
                  {cancelLabel || confirmOptions.cancelLabel || 'NO'}
                </Button>
                <Button
                  disabled={loading}
                  variant="contained"
                  onClick={handleAceptar}
                  startIcon={
                    <Icono color="inherit">
                      {acceptIcon || confirmOptions.acceptIcon || 'check'}
                    </Icono>
                  }
                >
                  {acceptLabel || confirmOptions.acceptLabel || 'SÍ, CONTINUAR'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </AlertDialog>
      )}
    </>
  )
}

export const ConfirmVistaPDF = forwardRef(ConfirmVistaPDFComponent)
