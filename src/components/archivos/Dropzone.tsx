import {
  Box,
  Card,
  CardActionArea,
  CircularProgress,
  Grid,
  Stack,
  Theme,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material'
import React, { CSSProperties, useEffect, useMemo, useState } from 'react'
import { FileRejection, useDropzone } from 'react-dropzone'
import { Icono } from '../Icono'
import { SesionPeticionDatosResult, useAlerts, useSession } from '@/hooks'
import { v4 as uuid } from 'uuid'
import { Constantes } from '@/config/Constantes'
import { alpha } from '@mui/system'
import { imprimir } from '@/utils/imprimir'
import './estilos.css'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { Servicios } from '@/services'
import Image from 'next/image'
import { InterpreteMensajes } from '@/utils'
import dynamic from 'next/dynamic'
import { FilePdfReactProps } from '@/components/preview/reactPdf/PdfReactType'
import { convertirUnidad } from '@/utils/conversor'
const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

const baseStyle = (theme: Theme, error?: string): CSSProperties => ({
  flex: 1,
  borderWidth: '2px',
  borderRadius: 4,
  borderColor: error
    ? theme.palette.error.main
    : alpha(theme.palette.divider, 0.23),
  borderStyle: 'dashed',
  outline: 'none',
  backgroundColor: theme.palette.background.paper,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '80px',
  padding: theme.spacing(1),
})

const baseUpladingStyle = (theme: Theme) => ({
  backgroundColor: alpha(theme.palette.primary.main, 0.2),
  backgroundImage: `linear-gradient(
      -45deg,
      ${theme.palette.background.paper} 25%,
      transparent 25%,
      transparent 50%,
      ${theme.palette.background.paper} 50%,
      ${theme.palette.background.paper} 75%,
      transparent 75%,
      transparent
    )`,
  backgroundSize: '50px 50px',
  animation: '$move 2s linear infinite',
})

const focusedStyle = (theme: Theme): CSSProperties => ({
  borderColor: theme.palette.primary.main,
})

const acceptStyle = (theme: Theme): CSSProperties => ({
  borderColor: theme.palette.success.main,
})

const rejectStyle = (theme: Theme): CSSProperties => ({
  borderColor: theme.palette.error.main,
})

export type UploadResponseModel = Array<{
  transactionId: string
  nombreOriginal: string
  uuid: string
  tipo: string
  tamanioBytes: number
  tamanioTexto: string
  url: string
}>

export type DropzoneFile = {
  id: string
  transactionId: string
  nombreOriginal: string
  nombreUUID: string
  tipo: string // All types: https://www.freeformatter.com/mime-types-list.html
  tamanioBytes: number
  url?: string
  file?: File
  uploaded: boolean

  imgUrlLocal?: string
}

type ProgressState = { id: string; value: number } | null

export type OnChangeFunction = (value: string) => void | Promise<void>

type Props = {
  id?: string
  multiple?: boolean
  error?: string
  value?: string
  disabled?: boolean
  onChange?: OnChangeFunction
  maxSize?: number
  maxFiles?: number
  dimensiones?: string // 32x32  Solo para el tipo imagen
  /**
   * Ejemplo:
   * accept: {
   *   'application/pdf': ['.pdf'],
   *   'image/png': ['.png'],
   *   'text/html': ['.html', '.htm'],
   * },
   */
  accept?: { [key: string]: string[] }
  tipoPermitido?: 'pdf' | 'png' | 'csv'
  variant?: 'standard' | 'outlined' | 'filled'
  necesitaToken?: boolean
  ocultarLabelTamanioMaximo?: boolean
  ocultarLabelCantidadMaxima?: boolean
}

export function Dropzone({
  id,
  multiple,
  value,
  disabled,
  necesitaToken = false,
  onChange,
  maxSize,
  maxFiles,
  accept,
  tipoPermitido = 'pdf',
  dimensiones,
  error,
  ocultarLabelTamanioMaximo,
  ocultarLabelCantidadMaxima,
}: Props) {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { Alerta } = useAlerts()
  const { sesionPeticionDatos } = useSession()

  let initialValue: DropzoneFile[] = []
  try {
    initialValue = value ? JSON.parse(value || '[]') : []
  } catch (err) {
    imprimir(err)
  }
  const [VALUE, setValue] = useState<DropzoneFile[]>(initialValue)
  const [uploading, setUploading] = useState(false)
  const [mostrarPDF, setMostrarPDF] = useState<boolean>(false)
  const [archivoPdfPreviewReact, setArchivoPdfPreviewReact] =
    useState<File | null>()
  const [archivoPdf, setArchivoPdf] = useState<FilePdfReactProps | null>(null)

  const cerrarModalPdf = () => {
    setMostrarPDF(false)
    setArchivoPdfPreviewReact(null)
    setArchivoPdf(null)
  }

  useEffect(() => {
    try {
      setValue(value ? JSON.parse(value || '[]') : [])
    } catch (err) {
      imprimir(err)
    }
  }, [value])

  const progressList = [
    useState<ProgressState>(null),
    useState<ProgressState>(null),
    useState<ProgressState>(null),
    useState<ProgressState>(null),
    useState<ProgressState>(null),
    useState<ProgressState>(null),
    useState<ProgressState>(null),
    useState<ProgressState>(null),
    useState<ProgressState>(null),
    useState<ProgressState>(null),
  ]

  const isUploading = (fileItem?: DropzoneFile): boolean => {
    if (!fileItem) {
      return uploading
    }
    return progressList.some(
      (state) => state[0] !== null && state[0].id === fileItem.id
    )
  }

  async function _uploadFile(
    file: File,
    transactionId: string,
    onProgress?: (progress: number, uploaded: boolean) => void
  ) {
    const FILE = file
    const formdata = new FormData()
    formdata.append('archivos', FILE)
    formdata.append('transactionId', transactionId)
    if (onProgress) onProgress(0, false)

    if (necesitaToken) {
      return await sesionPeticionDatos<UploadResponseModel>({
        tipo: 'post',
        url: `${Constantes.baseUrl}/storage/upload/${tipoPermitido}`,
        body: formdata,
        mostrarMensajeError: false,
        onProgress,
      }).then((resultado) => {
        if (onProgress) onProgress(100, true)
        return resultado
      })
    } else {
      return await Servicios.post({
        body: formdata,
        url: `${Constantes.baseUrl}/storage/upload/${tipoPermitido}`,
      }).then((result) => {
        if (onProgress) onProgress(100, true)
        return {
          esCorrecto: true,
          datos: result.datos,
          mensaje: result.mensaje,
        }
      })
    }
  }

  async function uploadFile(
    fileItem: DropzoneFile,
    setProgress: (state: ProgressState) => void
  ): Promise<SesionPeticionDatosResult<UploadResponseModel>> {
    if (!fileItem.file) return { esCorrecto: false, mensaje: '[file] error' }
    const FILE = fileItem.file
    const FILENAME = fileItem.nombreUUID
    const FILE_ID = fileItem.id
    const REAL_FILENAME = fileItem.nombreOriginal
    const onProgress = (progress: number, uploaded: boolean) => {
      setProgress(uploaded ? null : { id: FILE_ID, value: progress })
    }
    const tieneExtension = FILENAME.indexOf('.') >= 0
    if (!tieneExtension) {
      setProgress(null)
      Alerta({
        mensaje: `El nombre del archivo es incorrecto (No tiene extensión)\n"${REAL_FILENAME}"`,
        variant: 'error',
      })
      return {
        esCorrecto: false,
        mensaje: `[file] No tiene extensión ${FILENAME}`,
      }
    }
    let uploadResponse = { esCorrecto: false }
    try {
      uploadResponse = await _uploadFile(
        FILE,
        fileItem.transactionId,
        onProgress
      )
      return uploadResponse
    } catch (e) {
      setProgress(null)
      return uploadResponse
    } finally {
      setProgress(null)
    }
  }

  async function _removeFile(fileName: string) {
    if (necesitaToken) {
      const respuesta = await sesionPeticionDatos({
        tipo: 'delete',
        url: `${Constantes.baseUrl}/storage/archivo/${fileName}/eliminar`,
      })

      if (respuesta?.esCorrecto) {
        const newValue = VALUE.filter(
          (item: DropzoneFile) => item.nombreUUID !== fileName
        )
        setValue(newValue)
        if (onChange) onChange(JSON.stringify(newValue))
      }
      return respuesta
    } else {
      const respuesta = await Servicios.delete({
        url: `${Constantes.baseUrl}/storage/archivo/${fileName}/eliminar`,
      })
      if (respuesta) {
        const newValue = VALUE.filter(
          (item: DropzoneFile) => item.nombreUUID !== fileName
        )
        setValue(newValue)
        if (onChange) onChange(JSON.stringify(newValue))
      }
      return {
        esCorrecto: true,
        datos: respuesta.datos,
        mensaje: respuesta.mensaje,
      }
    }
  }

  async function removeFile(fileItem: DropzoneFile) {
    return await _removeFile(fileItem.nombreUUID)
  }

  const uploadPromiseField = uploadFile
  const removePromiseField = removeFile

  const handleDropzoneOnAdd = async (
    acceptedFiles: File[],
    rejectedFiles: FileRejection[]
  ) => {
    if (isUploading()) {
      Alerta({
        mensaje: 'Espere a que se guarden todos los archivos.',
        variant: 'warning',
      })
      return
    }

    if (acceptedFiles.length > 10) {
      Alerta({
        mensaje: 'Solo puede cargar 10 archivos al mismo tiempo.',
        variant: 'error',
      })
      return
    }

    //VALIDACIONES DE ARCHIVOS - DROPZONE
    // file-too-large  - archivo demasiado grande
    // file-invalid-type -Tipo de archivo no válido
    // file-invalid-extension file-rejected - Extensión de archivo no válida
    // file-rejected - Archivo rechazado
    // file-not-found - Archivo no encontrado
    const errorsSet = new Set<string>()
    rejectedFiles.forEach((rejection) => {
      const { file, errors } = rejection
      errors.forEach((error) => {
        switch (error.code) {
          case 'file-invalid-type':
            errorsSet.add(
              `El tipo de archivo "${file.name}" no está permitido.`
            )
            break
          case 'file-too-large':
            errorsSet.add(
              `El archivo "${file.name}" es demasiado grande, por favor cargue un archivo de tamaño menor o igual a ${maxSize && convertirUnidad(maxSize, 'bytes a MB')}.`
            )
            break
          case 'file-too-small':
            errorsSet.add(`El archivo "${file.name}" es demasiado pequeño.`)
            break
          case 'too-many-files':
            errorsSet.add(
              `Se permite subir un máximo de ${(maxFiles && maxFiles > 0 && maxFiles - VALUE.length) || 10} archivos.`
            )
            break
          case 'file-invalid-extension':
            errorsSet.add(
              `La extensión del archivo "${file.name}" no está permitida.`
            )
            break
          case 'file-rejected':
            errorsSet.add(
              `El archivo "${file.name}" fue rechazado por una razón no especificada.`
            )
            break
          case 'file-not-found':
            errorsSet.add(`No se encontró el archivo "${file.name}".`)
            break
          default:
            errorsSet.add(`Error desconocido en el archivo "${file.name}".`)
            break
        }
      })
    })
    const errors = Array.from(errorsSet)
    if (errors.length > 0) {
      Alerta({
        mensaje: errors.join('\n'),
        variant: 'error',
      })
      imprimir('🚨 ', errors.join('\n'))
      return
    }

    const promises: Promise<SesionPeticionDatosResult<UploadResponseModel>>[] =
      []
    const emptyArray: DropzoneFile[] = []
    const newFileItemValue = emptyArray.concat(VALUE)

    acceptedFiles.forEach((fileObject, index) => {
      const stateFree = progressList[index]

      const FILE_ID = uuid()
      const TRANSACTION_ID = uuid()
      const newFileItem: DropzoneFile = {
        id: FILE_ID,
        transactionId: TRANSACTION_ID,
        nombreOriginal: fileObject.name,
        nombreUUID: 'UUID.pdf',
        file: fileObject,
        tamanioBytes: fileObject.size,
        tipo: fileObject.type,
        imgUrlLocal: URL.createObjectURL(fileObject),
        uploaded: false,
      }

      const cb = (state: ProgressState) => {
        stateFree[1](state)
      }
      cb({ id: FILE_ID, value: 0 })
      promises.push(uploadPromiseField(newFileItem, cb))
      newFileItemValue.push(newFileItem)
    })

    if (promises.length > 0) {
      promises.push(
        new Promise((resolve) =>
          setTimeout(() => resolve({ esCorrecto: true }), 500)
        )
      )
    }

    const newValue = JSON.stringify(newFileItemValue)
    if (onChange) onChange(newValue)

    setUploading(true)
    await Promise.all(promises).then((results) => {
      setUploading(false)
      if (results.some((result) => !result.esCorrecto)) {
        Alerta({
          mensaje: results
            .filter((r) => !r.esCorrecto)
            .map(
              (r) =>
                r.mensaje ||
                'Ocurrió un error en la verificación del tipo de archivo, vuelve a intentarlo.'
            )
            .join(', '),
          variant: 'error',
        })
        // RESTAURA LA INFO DE LOS ARCHIVOS SUBIDOS PORQUE SE ENCONTRARON ERRORES
        setValue(VALUE)
        if (onChange) onChange(JSON.stringify(VALUE))
        return
      }
      const valorItemActualizado: DropzoneFile[] = newFileItemValue.map(
        (nuevo) => {
          if (nuevo.uploaded) return nuevo

          const archivoGuardado = results
            .filter((x) => x.datos)
            .map((x) => x.datos![0])
            .find((x) => x.transactionId === nuevo.transactionId)!

          return {
            id: nuevo.id,
            transactionId: archivoGuardado.transactionId,
            nombreOriginal: archivoGuardado.nombreOriginal,
            nombreUUID: archivoGuardado.uuid,
            tamanioBytes: archivoGuardado.tamanioBytes,
            tipo: archivoGuardado.tipo,
            imgUrlLocal: nuevo.imgUrlLocal,
            url: archivoGuardado.url,
            uploaded: true,
          }
        }
      )
      // ACTUALIZA LA INFO DE LOS ARCHIVOS SUBIDOS CON LA RESPUESTA DEL SERVIDOR
      setValue(valorItemActualizado)
      if (onChange) onChange(JSON.stringify(valorItemActualizado))
    })
  }

  const handleDropzoneOnDelete = async (deleteFileItem: DropzoneFile) => {
    if (isUploading()) {
      Alerta({
        mensaje: 'Por favor espere a que se guarde el archivo.',
        variant: 'error',
      })
      return
    }
    const newFileItemValue = VALUE.filter(
      (item: DropzoneFile) => item.id !== deleteFileItem.id
    )
    const newValue = JSON.stringify(newFileItemValue)
    setValue(newFileItemValue)
    if (onChange) onChange(newValue)

    await removePromiseField(deleteFileItem)
  }

  const deshabilitado =
    disabled || Boolean(maxFiles && maxFiles > 0 && VALUE.length >= maxFiles)
  const cantidadMaximaAsubir =
    (maxFiles && maxFiles > 0 && maxFiles - VALUE.length) || 10

  const { getRootProps, getInputProps, isFocused, isDragAccept, isDragReject } =
    useDropzone({
      maxFiles: cantidadMaximaAsubir,
      multiple,
      maxSize,
      accept,
      disabled: deshabilitado,
      onDrop: handleDropzoneOnAdd,
    })

  const style: CSSProperties = useMemo(
    () => ({
      ...baseStyle(theme, error),
      ...(isFocused ? focusedStyle(theme) : {}),
      ...(isDragAccept ? acceptStyle(theme) : {}),
      ...(isDragReject ? rejectStyle(theme) : {}),
    }),
    [isFocused, theme, isDragAccept, isDragReject, error]
  )

  const uploadingStyle = useMemo(
    () => ({
      ...baseUpladingStyle(theme),
    }),
    [theme]
  )

  const ContenidoCardFilePreview = ({
    archivo,
    icono,
    value,
  }: {
    archivo: DropzoneFile
    icono: string
    value: any
  }) => (
    <Card
      variant={'outlined'}
      sx={{
        borderRadius: 3,
        height: 75,
        pl: 2,
        pr: 1,
        pt: 2,
      }}
    >
      <Stack
        direction="row"
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Stack direction={'row'} spacing={1} alignItems={'center'}>
          {archivo.tipo === 'png' ? (
            <Image
              src={archivo.imgUrlLocal ?? ''}
              alt="Logo Entidad"
              width={0}
              height={0}
              style={{ width: 'auto', height: '50px' }}
            />
          ) : (
            <Icono fontSize="large">{icono}</Icono>
          )}

          <Stack direction={'column'} sx={{ display: 'grid' }}>
            <Typography
              sx={{
                width: '100%',
                display: '-webkit-box',
                overflow: 'hidden',
                WebkitBoxOrient: 'vertical',
                textOverflow: 'ellipsis',
                WebkitLineClamp: `${1}`,
              }}
              variant="caption"
            >
              {archivo.nombreOriginal}
            </Typography>
            <Typography variant="caption" color={'text.secondary'}>
              {convertirUnidad(archivo.tamanioBytes, 'bytes a MB')}
            </Typography>
          </Stack>
        </Stack>
        {value != null ? (
          <CircularProgress size={20} />
        ) : (
          <IconoTooltip
            id={`id-quitar-archivo-${0}`}
            color="primary"
            titulo={'Quitar archivo'}
            key={`accionQuitarArchivo`}
            accion={(event) => {
              event.preventDefault()
              event.stopPropagation()
              handleDropzoneOnDelete(archivo)
            }}
            icono={'cancel'}
            name={'Quitar Archivo'}
          />
        )}
      </Stack>
    </Card>
  )

  const handleClick = (fileItem: DropzoneFile) => {
    if (isUploading(fileItem)) {
      Alerta({ mensaje: 'Por favor espere a que se guarde el archivo.' })
      return
    }
    if (!fileItem.url) return
    setArchivoPdf(null)
    setMostrarPDF(true)
    setArchivoPdf({
      url: fileItem.url,
      nombre: fileItem.nombreOriginal,
    })
  }

  const handleSetArchivo = async (item: DropzoneFile) => {
    // Convertir la URL de la imagen a un objeto File
    if (item.imgUrlLocal) {
      try {
        const response = await fetch(item.imgUrlLocal)
        const blob = await response.blob()
        const newFile = new File([blob], item.nombreOriginal, {
          type: item.tipo,
        })
        setArchivoPdfPreviewReact(newFile)
      } catch (error) {
        Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
      }
    }
  }

  const renderMiniatura = () => {
    return (
      <Box>
        <Grid container spacing={1} mt={1}>
          {VALUE.map((item: DropzoneFile, index) => {
            const state = progressList.find(
              (state) => state[0] !== null && state[0].id === item.id
            )
            const value = state && state[0] !== null ? state[0].value : null
            return (
              <Grid
                key={`archivo-${index}`}
                item
                xs={12}
                sm={VALUE.length == 1 ? 12 : 6}
                md={VALUE.length == 1 ? 12 : 6}
              >
                <Box width={'100%'}>
                  {item.tipo === 'pdf' ? (
                    <CardActionArea
                      component="span"
                      onClick={() => {
                        if (item.imgUrlLocal) {
                          if (isUploading(item)) {
                            Alerta({
                              mensaje:
                                'Por favor espere a que se guarde el archivo.',
                            })
                            return
                          }
                          setMostrarPDF(true)
                          handleSetArchivo(item)
                        } else {
                          handleClick(item)
                        }
                      }}
                    >
                      {ContenidoCardFilePreview({
                        archivo: item,
                        icono: 'picture_as_pdf',
                        value: value,
                      })}
                    </CardActionArea>
                  ) : (
                    ContenidoCardFilePreview({
                      archivo: item,
                      icono: 'description',
                      value: value,
                    })
                  )}
                </Box>
              </Grid>
            )
          })}
        </Grid>
      </Box>
    )
  }

  return (
    <>
      <CustomDialog
        isOpen={mostrarPDF}
        title={archivoPdfPreviewReact?.name || archivoPdf?.nombre || 'Archivo'}
        handleClose={cerrarModalPdf}
        altoMaximo={xs ? false : true}
        maxWidth={'md'}
      >
        <Box
          sx={{
            height: '100%',
            width: '100%',
            position: 'relative',
            overflow: 'auto',
            p: xs ? 0 : 1,
          }}
        >
          {archivoPdf && (
            <PdfPreviewReact
              file={archivoPdf}
              bgcolor={
                theme.palette.mode === 'dark'
                  ? theme.palette.background.default
                  : theme.palette.grey[200]
              }
            />
          )}
          {archivoPdfPreviewReact && (
            <PdfPreviewReact
              fileObjeto={{
                archivo: archivoPdfPreviewReact,
                id: `id-${archivoPdfPreviewReact.name}-${archivoPdfPreviewReact.size}`,
              }}
              bgcolor={
                theme.palette.mode === 'dark'
                  ? theme.palette.background.default
                  : theme.palette.grey[200]
              }
            />
          )}
        </Box>
      </CustomDialog>

      <div className="container">
        <div
          className={isUploading() ? 'dropzone-uploading-container' : undefined}
          {...getRootProps({
            style: { ...style, ...(isUploading() ? uploadingStyle : {}) },
          })}
        >
          {isUploading() && (
            <>
              <Typography align="center" variant="h6" color={'primary'}>
                Guardando archivos...
              </Typography>
              <Typography align="center" variant="body1">
                Por favor espere a que se guarden todos los archivos antes de
                continuar.
              </Typography>
            </>
          )}
          <input id={id} {...getInputProps()} />
          {!isUploading() && (
            <>
              <Box textAlign={'center'}>
                <Typography
                  component={'span'}
                  sx={{
                    paddingRight: 0.5,
                    color: error
                      ? theme.palette.error.main
                      : deshabilitado
                        ? 'text.disabled'
                        : 'primary.main',
                  }}
                >
                  {multiple
                    ? 'Arrastre y suelte varios archivos'
                    : 'Arrastre y suelte un archivo'}
                </Typography>
                <Typography component={'span'} color={'text.secondary'}>
                  o haga click aquí
                </Typography>
              </Box>
              <Box
                sx={{
                  color: error
                    ? theme.palette.error.main
                    : deshabilitado
                      ? 'text.disabled'
                      : 'primary.main',
                }}
              >
                <Icono fontSize="large" color="inherit">
                  cloud_upload
                </Icono>
              </Box>
              <Box
                width={'100%'}
                display={'flex'}
                justifyContent={'space-evenly'}
              >
                <Typography
                  component={'span'}
                  fontSize={11}
                  color={'text.secondary'}
                >
                  Formato:{' '}
                  <b style={{ textTransform: 'uppercase' }}>
                    {tipoPermitido}
                  </b>{' '}
                </Typography>

                {multiple &&
                  maxFiles &&
                  maxFiles > 0 &&
                  !ocultarLabelCantidadMaxima && (
                    <Typography
                      component={'span'}
                      fontSize={11}
                      color={'text.secondary'}
                    >
                      Cantidad máxima: <b>{maxFiles}</b>{' '}
                    </Typography>
                  )}
                {maxSize && !ocultarLabelTamanioMaximo && (
                  <Typography
                    component={'span'}
                    fontSize={11}
                    color={'text.secondary'}
                  >
                    Tamaño máximo:{' '}
                    <b>{convertirUnidad(maxSize, 'bytes a MB')}</b>
                  </Typography>
                )}
                {dimensiones && (
                  <Typography
                    component={'span'}
                    fontSize={11}
                    color={'text.secondary'}
                  >
                    Dimensiones: <b>{dimensiones}</b>
                  </Typography>
                )}
              </Box>
            </>
          )}
        </div>
        {renderMiniatura()}
      </div>
    </>
  )
}
