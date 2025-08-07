import {
  Box,
  Button,
  Card,
  CardActionArea,
  CircularProgress,
  CircularProgressProps,
  Grid,
  Stack,
  Theme,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import React, {
  CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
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
import { delay, InterpreteMensajes } from '@/utils'
import dynamic from 'next/dynamic'
import { FilePdfReactProps } from '@/components/preview/reactPdf/PdfReactType'
import { convertirUnidad, convertirUnidadNumber } from '@/utils/conversor'
import { TooltipCustom } from '../tooltip/TooltipCustom'

const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

const FormMosparoFiles = dynamic(
  () => import('@/components/mosparo/FormMosparoFiles'),
  {
    ssr: false,
  }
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
  estado?: 'correcto' | 'enviando' | 'error' | 'inicial'
  icono?: string
}
export type OnChangeFunction = (value: string) => void | Promise<void>

// #region types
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
  setLoading?: (estado: boolean) => void
  mostrarPorcentajeProgresoEnvio?: boolean
  origen: 'ventanilla' | 'ventanilla-digital' | 'funcionario'
  documento?: string
  plantilla?: string
}

export function DropzoneCustom({
  id,
  multiple,
  value,
  disabled,
  necesitaToken = true,
  onChange,
  maxSize,
  maxFiles,
  accept,
  tipoPermitido = 'pdf',
  dimensiones,
  error,
  ocultarLabelTamanioMaximo,
  ocultarLabelCantidadMaxima,
  setLoading,
  mostrarPorcentajeProgresoEnvio = false,
  origen,
  documento,
  plantilla,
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
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [mostrarPDF, setMostrarPDF] = useState<boolean>(false)
  const [archivoPdfPreviewReact, setArchivoPdfPreviewReact] =
    useState<File | null>()
  const [archivoPdf, setArchivoPdf] = useState<FilePdfReactProps | null>(null)
  const [iconoEstadoHover, setIconoEstadoHover] = useState<{
    id: string
    icono: string
  }>({ id: '', icono: '' })

  const [progresoEnvio, setProgresoEnvio] = useState<{
    id: string
    tamanio: number
    value: number
  }>({ id: '', tamanio: 100000, value: 10 })
  const [velocidadCargaArchivo, setVelocidadCargaArchivo] = useState(
    5000 * 1024 //velocidad carga de archivo inicial
  )

  const refSubmitToken = useRef('')
  const refValidationToken = useRef('')

  const resetMosparoRef = useRef<() => void>()
  const submitButtonRef = useRef<HTMLButtonElement>(null)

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

  // #region progreso de envío
  function CircularProgressWithLabel(
    props: CircularProgressProps & { value: number }
  ) {
    return (
      <Box position="relative" display="inline-flex">
        <CircularProgress variant="determinate" {...props} />
        <Box
          top={0}
          left={0}
          bottom={0}
          right={0}
          sx={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 0,
            m: 0,
          }}
        >
          <Typography
            variant={'caption'}
            fontSize={'9px'}
            component="div"
            color="text.secundary"
          >{`${Math.round(props.value)}%`}</Typography>
        </Box>
      </Box>
    )
  }

  const calcularProgreso = (tamanio: number, velocidad: number, id: string) => {
    if (mostrarPorcentajeProgresoEnvio) {
      const valorInicio =
        tamanio > convertirUnidadNumber(5, 'MB a bytes') ? 5 : 10 // 5 MB en bytes

      setProgresoEnvio((prevState) => ({ ...prevState, id, tamanio, value: 5 }))
      const progresoMaximo =
        tamanio > convertirUnidadNumber(5, 'MB a bytes') ? 85 : 90 // 5 MB en bytes

      const intervalo = setInterval(() => {
        setProgresoEnvio((prevState) => {
          if (prevState.id === id) {
            const nuevoProgreso = Math.min(
              progresoMaximo,
              Math.max(
                valorInicio,
                prevState.value + (velocidad / tamanio) * 100
              )
            )

            // Si el nuevo progreso es mayor o igual a 80 o manualmente se actualiza a 90, detenemos el intervalo
            if (nuevoProgreso >= 80 || prevState.value === 90) {
              clearInterval(intervalo)
            }

            return { ...prevState, value: nuevoProgreso }
          }
          return prevState
        })
      }, 1000)
    }
  }
  const ajusteProgresoEnvio = async () => {
    if (mostrarPorcentajeProgresoEnvio) {
      await delay(10)
      setProgresoEnvio((prevState) => ({ ...prevState, value: 100 }))
      await delay(150)
    }
  }

  const isUploading = (fileItem?: DropzoneFile): boolean => {
    if (!fileItem) {
      return uploading
    }
    return true
  }

  async function uploadFile(
    fileItem: DropzoneFile
  ): Promise<SesionPeticionDatosResult<UploadResponseModel>> {
    if (!fileItem.file) return { esCorrecto: false, mensaje: '[file] error' }
    const FILE = fileItem.file
    const FILENAME = fileItem.nombreUUID
    const REAL_FILENAME = fileItem.nombreOriginal

    const tieneExtension = FILENAME.indexOf('.') >= 0
    if (!tieneExtension) {
      Alerta({
        mensaje: `El nombre del archivo es incorrecto (No tiene extensión)\n"${REAL_FILENAME}"`,
        variant: 'error',
      })
      return {
        esCorrecto: false,
        mensaje: `[file] No tiene extensión ${FILENAME}`,
      }
    }

    let uploadResponse: SesionPeticionDatosResult<UploadResponseModel> = {
      esCorrecto: false,
    }
    try {
      uploadResponse = await _uploadFile(FILE, fileItem.transactionId)
      return uploadResponse
    } catch (e) {
      return uploadResponse
    }
  }

  async function _uploadFile(
    file: File,
    transactionId: string
  ): Promise<SesionPeticionDatosResult<UploadResponseModel>> {
    const formdata = new FormData()
    formdata.append('archivos', file)
    formdata.append('transactionId', transactionId)
    formdata.append('origen', origen)

    // PARA IDENTIFICAR SI EL ARCHIVO A CARGAR ES PARA UN DOCUMENTO EXISTENTE (ya se tiene idDocumento) O PARA UN NUEVO DOCUMENTO (solo se tiene idPlantilla)
    if (documento) formdata.append('documento', documento)
    else if (plantilla) formdata.append('plantilla', plantilla)

    // PARA QUE MOSPARO REGENERE LOS TOKENS
    await delay(1000)
    const headers = {
      'X-Mosparo-Submit-Token': refSubmitToken.current,
      'X-Mosparo-Validation-Token': refValidationToken.current,
      'file-origin': origen,
    }

    if (necesitaToken) {
      return await sesionPeticionDatos<UploadResponseModel>({
        tipo: 'post',
        url: `${Constantes.baseUrl}/storage/upload/${tipoPermitido}`,
        body: formdata,
        headers: headers,
        mostrarMensajeError: false,
      }).then((resultado) => {
        if (resetMosparoRef.current) {
          resetMosparoRef.current()
        }
        return resultado
      })
    } else {
      return await Servicios.post({
        body: formdata,
        url: `${Constantes.baseUrl}/storage/upload/${tipoPermitido}`,
        headers,
      }).then((result) => {
        if (resetMosparoRef.current) {
          resetMosparoRef.current()
        }
        return {
          esCorrecto: true,
          datos: result.datos,
          mensaje: result.mensaje,
        }
      })
    }
  }

  // #region removiendo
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

  const removePromiseField = removeFile

  const velocidadCarga = (
    startTime: number,
    endTime: number,
    fileSizeBytes: number
  ) => {
    const tiempoTotal = (endTime - startTime) / 1000 // Convertir a segundos
    const velocidadEnBytesPorSegundo = fileSizeBytes / tiempoTotal
    setVelocidadCargaArchivo(velocidadEnBytesPorSegundo)
    const velocidadInternet = velocidadEnBytesPorSegundo / 1024
    imprimir(velocidadInternet.toFixed(2), 'KB/s')
  }

  // #region validacion errores
  const validacionDeErrores = (
    rejectedFiles: FileRejection[],
    maxSize: number | undefined,
    maxFiles: number | undefined
  ): string[] => {
    const errorsSet = new Set<string>()

    //VALIDACIONES DE ARCHIVOS - DROPZONE
    // file-too-large  - archivo demasiado grande
    // file-invalid-type -Tipo de archivo no válido
    // file-invalid-extension file-rejected - Extensión de archivo no válida
    // file-rejected - Archivo rechazado
    // file-not-found - Archivo no encontrado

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

    return Array.from(errorsSet)
  }

  // #region adicionando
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

    const errors = validacionDeErrores(rejectedFiles, maxSize, maxFiles)
    if (errors.length > 0) {
      Alerta({
        mensaje: errors.join('\n'),
        variant: 'error',
      })
      imprimir('🚨 ', errors.join('\n'))
      return
    }

    const filteredFiles = VALUE.slice()
    let newFileItemValue = filteredFiles.filter(
      (file) => file.estado !== 'error'
    )

    // Agregar nuevos archivos aceptados
    setUploading(true)
    if (setLoading) setLoading(true)

    acceptedFiles.forEach((fileObject) => {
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
        estado: 'inicial',
        icono: 'access_time',
      }
      newFileItemValue.push(newFileItem)
    })

    // Actualizar el estado con los objetos generados
    setValue(newFileItemValue)
    if (onChange) onChange(JSON.stringify(newFileItemValue))
    // Proceso de carga para archivos nuevos
    for (const newFileItem of newFileItemValue.filter(
      (item) => item.estado === 'inicial'
    )) {
      if (submitButtonRef.current) {
        // simulamos clic al formulario de mosparo por cada archivo que se sube
        submitButtonRef.current.click()
      }

      newFileItemValue = newFileItemValue.map((nuevo) => {
        if (nuevo.id === newFileItem.id) {
          return {
            ...nuevo,
            estado: 'enviando',
            icono: 'cached',
          }
        }
        return nuevo
      })
      const startTime = performance.now()
      calcularProgreso(
        newFileItem.tamanioBytes,
        velocidadCargaArchivo,
        newFileItem.id
      )
      setValue(newFileItemValue)
      if (onChange) onChange(JSON.stringify(newFileItemValue))
      const result = await uploadFile(newFileItem) //cargando los archivos
      if (!result.esCorrecto) {
        Alerta({
          mensaje:
            result.mensaje ||
            `Error al subir el archivo ${newFileItem.nombreOriginal}.`,
          variant: 'error',
        })
        newFileItemValue = newFileItemValue.map((nuevo) => {
          if (nuevo.id === newFileItem.id) {
            return {
              ...nuevo,
              estado: 'error',
              icono: 'error',
            }
          }
          return nuevo
        })
        setValue(newFileItemValue)
        if (onChange) onChange(JSON.stringify(newFileItemValue))
      } else {
        await ajusteProgresoEnvio()
        const archivoGuardado = result.datos![0]
        newFileItemValue = newFileItemValue.map((nuevo) => {
          if (nuevo.id === newFileItem.id) {
            return {
              ...nuevo,
              transactionId: archivoGuardado.transactionId,
              nombreOriginal: archivoGuardado.nombreOriginal,
              nombreUUID: archivoGuardado.uuid,
              tamanioBytes: archivoGuardado.tamanioBytes,
              tipo: archivoGuardado.tipo,
              imgUrlLocal: nuevo.imgUrlLocal,
              url: archivoGuardado.url,
              uploaded: true,
              estado: 'correcto',
              icono: 'task_alt',
            }
          }
          return nuevo
        })
        //actualizando el de los archivos
        setValue(newFileItemValue)
        if (onChange) onChange(JSON.stringify(newFileItemValue))
      }
      const endTime = performance.now()
      velocidadCarga(startTime, endTime, newFileItem.tamanioBytes)
    }
    setUploading(false)
    if (setLoading) setLoading(false)
  }

  // #region eliminando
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

  // #region borrando todo
  const borrarTodo = async () => {
    imprimir('🗑️ borrando todo')
    setUploading(true)
    setLoadingDelete(true)
    if (setLoading) setLoading(true)

    for (const newFileItem of VALUE) {
      await handleDropzoneOnDelete(newFileItem)
    }

    setValue(initialValue)
    if (onChange) onChange('[]')
    setUploading(false)
    setLoadingDelete(false)
    if (setLoading) setLoading(false)
  }

  // #region card preview
  const ContenidoCardFilePreview = ({
    archivo,
    icono,
    iconoSeleccionado,
    numero,
  }: {
    archivo: DropzoneFile
    icono: string
    iconoSeleccionado?: string | undefined
    numero: number
  }) => {
    const bgColor =
      archivo.estado === 'inicial'
        ? alpha(theme.palette.divider, 0.05)
        : archivo.estado === 'error'
          ? alpha(theme.palette.error.main, 0.07)
          : archivo.estado === 'enviando'
            ? alpha(theme.palette.success.main, 0.05)
            : archivo.estado === 'correcto'
              ? 'transparent'
              : 'transparent'
    const bgLabel =
      archivo.estado === 'inicial'
        ? theme.palette.grey[600]
        : archivo.estado === 'error'
          ? theme.palette.error.main
          : archivo.estado === 'enviando'
            ? theme.palette.success.main
            : archivo.estado === 'correcto'
              ? 'text.primary'
              : 'text.primary'
    const iconoColor =
      archivo.estado === 'inicial'
        ? theme.palette.grey[600]
        : archivo.estado === 'error'
          ? theme.palette.error.main
          : archivo.estado === 'enviando'
            ? theme.palette.success.main
            : archivo.estado === 'correcto'
              ? theme.palette.primary.main
              : theme.palette.primary.main

    const bgSecundary =
      archivo.estado === 'inicial' ? theme.palette.grey[600] : 'text.secondary'

    return (
      <Card
        variant={'outlined'}
        sx={{
          borderRadius: 2,
          height: 75,
          pl: 2,
          pr: 1,
          pt: 2,
          bgcolor: bgColor,
          border: `1px solid ${
            iconoSeleccionado
              ? archivo.estado === 'correcto'
                ? alpha(theme.palette.primary.main, 0.5)
                : archivo.estado
                  ? alpha(theme.palette.error.main, 0.5)
                  : alpha(theme.palette.primary.main, 0.5)
              : theme.palette.divider
          }`,
        }}
      >
        <Typography
          sx={{ position: 'absolute', left: '7px', top: '3px' }}
          variant={'caption'}
          color={'text.disabled'}
        >
          {VALUE.length > 1 ? numero : ''}
        </Typography>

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
              <Icono fontSize="large" sx={{ color: iconoColor }}>
                {icono}
              </Icono>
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
                  color: bgLabel,
                }}
                fontWeight={430}
                variant="caption"
              >
                {archivo.nombreOriginal}
              </Typography>
              <Typography variant="caption" sx={{ color: bgSecundary }}>
                {convertirUnidad(archivo.tamanioBytes, 'bytes a MB')}
              </Typography>
            </Stack>
          </Stack>
          {archivo.estado === 'enviando' ? (
            <>
              {mostrarPorcentajeProgresoEnvio ? (
                <Box mr={1} width={'28px'}>
                  <CircularProgressWithLabel
                    size={'28px'}
                    sx={{ color: bgLabel }}
                    value={progresoEnvio.value}
                  />
                </Box>
              ) : (
                <CircularProgress
                  size={20}
                  sx={{ mr: 1, color: theme.palette.success.main }}
                />
              )}
            </>
          ) : (
            <IconoTooltip
              id={`id-quitar-archivo-${0}`}
              titulo={
                iconoSeleccionado
                  ? archivo.estado === 'error'
                    ? 'Eliminar todos los archivos erróneos'
                    : 'Eliminar archivo'
                  : ''
              }
              key={`accionQuitarArchivo`}
              mostrarTooltip={!!iconoSeleccionado}
              accion={(event) => {
                if (iconoSeleccionado) {
                  event.preventDefault()
                  event.stopPropagation()
                  handleDropzoneOnDelete(archivo).finally()
                }
              }}
              icono={iconoSeleccionado || archivo.icono || 'task_alt'}
              name={'Quitar Archivo'}
              sx={{
                color: iconoSeleccionado
                  ? theme.palette.error.main
                  : archivo.estado === 'correcto' ||
                      archivo.estado === undefined
                    ? theme.palette.success.dark
                    : bgLabel,
              }}
            />
          )}
        </Stack>
      </Card>
    )
  }

  const handleClick = (fileItem: DropzoneFile) => {
    if (isUploading()) {
      Alerta({
        mensaje: 'Por favor espere a que se guarde el archivo.',
        variant: 'warning',
      })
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
          type: item.tipo === 'pdf' ? 'application/pdf' : item.tipo,
        })
        setArchivoPdfPreviewReact(newFile)
      } catch (error) {
        Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
      }
    }
  }

  const handleMouseOver = (id: string) => {
    setIconoEstadoHover({ id: id, icono: 'delete' })
  }

  const handleMouseOut = (id: string) => {
    setIconoEstadoHover({ id: id, icono: '' })
  }

  // #region renderMiniatura
  const renderMiniatura = () => {
    return (
      <Box>
        <Grid container spacing={1} mt={1}>
          {VALUE.map((item: DropzoneFile, index) => {
            const seleccionado =
              iconoEstadoHover.id === item.id &&
              (item.estado === 'error' ||
                item.estado === 'correcto' ||
                item.estado === undefined)
                ? iconoEstadoHover.icono
                : undefined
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
                          if (isUploading()) {
                            Alerta({
                              mensaje:
                                'Por favor espere a que se guarde el archivo.',
                              variant: 'warning',
                            })
                            return
                          }
                          setMostrarPDF(true)
                          handleSetArchivo(item)
                        } else {
                          handleClick(item)
                        }
                      }}
                      onMouseOver={() => handleMouseOver(item.id)}
                      onMouseOut={() => handleMouseOut(item.id)}
                    >
                      {ContenidoCardFilePreview({
                        archivo: item,
                        icono: 'picture_as_pdf',
                        iconoSeleccionado: seleccionado,
                        numero: index + 1,
                      })}
                    </CardActionArea>
                  ) : (
                    <CardActionArea
                      component="span"
                      onMouseOver={() => handleMouseOver(item.id)}
                      onMouseOut={() => handleMouseOut(item.id)}
                    >
                      {ContenidoCardFilePreview({
                        archivo: item,
                        icono: 'description',
                        iconoSeleccionado: seleccionado,
                        numero: index + 1,
                      })}
                    </CardActionArea>
                  )}
                </Box>
              </Grid>
            )
          })}
        </Grid>
      </Box>
    )
  }

  // Render principal
  const dropzoneContent = (
    <>
      <CustomDialog
        isOpen={mostrarPDF}
        title={archivoPdfPreviewReact?.name || archivoPdf?.nombre || 'Archivo'}
        handleClose={cerrarModalPdf}
        altoMaximo={!xs}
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
                {loadingDelete
                  ? 'Eliminando archivos...'
                  : 'Guardando archivos...'}
              </Typography>
              <Typography align="center" variant="body1">
                Por favor espere a que se
                {loadingDelete ? ' eliminen ' : ' guarden '}
                todos los archivos antes de continuar.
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
                  typeof maxFiles === 'number' &&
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
        {VALUE.length > 1 && (
          <Box sx={{ display: 'flex', mt: 0.5, mb: -1 }}>
            <TooltipCustom title={'Eliminar todos los archivos'}>
              <Button
                disabled={isUploading()}
                sx={{
                  //bgcolor: theme.palette.error.main,
                  py: 0,
                  px: 0.5,
                  m: 0,
                  marginLeft: 'auto',
                  border: `1px solid ${isUploading() ? theme.palette.divider : alpha(theme.palette.error.main, 0.5)}`,
                  '&:hover': {
                    color: '#fff',
                    bgcolor: theme.palette.error.main,
                  },
                }}
                color={'error'}
                variant={'outlined'}
                onClick={borrarTodo}
              >
                <Icono color={'inherit'} fontSize={'medium'}>
                  delete_sweep
                </Icono>
              </Button>
            </TooltipCustom>
          </Box>
        )}

        {renderMiniatura()}
      </div>
    </>
  )

  if (necesitaToken) {
    return (
      <FormMosparoFiles
        id={`${id}-mosparo-form`}
        origenValue={origen}
        onSubmit={(_transactionId, submitToken, validationToken) => {
          imprimir('🗳️ Mosparo submit', submitToken, validationToken)
          refSubmitToken.current = submitToken
          refValidationToken.current = validationToken
        }}
      >
        {dropzoneContent}
        {/* AGREGAMOS UN BOTÓN INVISIBLE PARA SIMULAR EL ENVÍO DEL FORMULARIO */}
        <button
          type="submit"
          ref={submitButtonRef}
          style={{
            display: 'none',
          }}
        />
      </FormMosparoFiles>
    )
  }

  return dropzoneContent
}
