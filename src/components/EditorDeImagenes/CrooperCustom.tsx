import { Box, Button, Typography, useMediaQuery, useTheme } from '@mui/material'
import React, { useEffect, useRef, useState } from 'react'
import { Area, Point } from 'react-easy-crop/types'
import getCroppedImg from './cropimage'
import { delay } from '@/utils'
import { Icono } from '../Icono'
import { useAlerts, useSession } from '@/hooks'
import ProgresoLineal from '../progreso/ProgresoLineal'
import { Constantes } from '@/config/Constantes'
import { v4 as uuid } from 'uuid'
import { UploadResponseModel } from '../archivos/DropzoneCustom'
import { convertirUnidad } from '@/utils/conversor'
import {
  AspectoEdicionImagen,
  BotonesEdicionImagen,
  ButtonEdicionImgType,
} from './BotonesEdicionImagen'
import { VistaDeImagenEdicion } from './VistaDeImagenEdicion'
import { obtenerImagenBlobURL } from '@/utils/consultas'
import dynamic from 'next/dynamic'

type CrooperProps = {
  id: string
  imagenSrc?: string
  tamanioMaximo: number
  nombreImagenActual?: string | null
  cropShape?: 'rect' | 'round'
  aspecto?: AspectoEdicionImagen
  tipoImagen?: 'jpg' | 'png' | 'jpeg'
  tipo?: 'logo' | 'foto' | 'imagen'
  botonesOcultar?: ButtonEdicionImgType[]
  accionCancelar: () => void
  accionCorrectaGuardarImagen: (
    archivo: GuardarImagenCropType,
    nombreImagenActual: string | null
  ) => void
  accionCorrectaEliminarImagen?: (nombreImagenActual: string) => void
  modificarTamanio?: boolean
}

const FormMosparoFiles = dynamic(
  () => import('@/components/mosparo/FormMosparoFiles'),
  {
    ssr: false,
  }
)

export type GuardarImagenCropType = {
  tipoImagen: string
  tamanioBytes: number
  nombreImagenNuevo: string
}

export const CrooperCustom = ({
  id,
  imagenSrc,
  tamanioMaximo,
  nombreImagenActual,
  cropShape = 'round',
  aspecto = '1:1',
  tipo = 'imagen',
  botonesOcultar,
  tipoImagen,
  accionCancelar,
  accionCorrectaGuardarImagen,
  accionCorrectaEliminarImagen,
  modificarTamanio = false,
}: CrooperProps) => {
  const theme = useTheme()
  const [dogImg, setDogImg] = useState('')
  const { Alerta } = useAlerts()
  const [tipoImagenCrop, setTipoImagenCrop] = useState<string>(
    tipoImagen ? tipoImagen : 'jpeg'
  )
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
  const [rotation, setRotation] = useState(0)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [zoom, setZoom] = useState(1)
  const [renderizarCropper, setRenderizarCropper] = useState(false)
  const { sesionPeticionDatos } = useSession()
  const [formaSeleccionado, setFormaSeleccionado] = useState<string>(cropShape)
  const [aspectoSeleccionado, setAspectoSeleccionado] =
    useState<AspectoEdicionImagen>(aspecto ? aspecto : '1:1')
  const [loading, setLoading] = useState(false)
  const onCropComplete = (croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }

  const [origenValue, setOrigenValue] = useState(tipo)
  const resetMosparoRef = useRef<() => void>()

  // Flag para indicar que se solicitó guardado
  const [guardadoPendiente, setGuardadoPendiente] = useState(false)

  // VERIFICACIÓN CON MOSPARO
  const submitButtonRef = useRef<HTMLButtonElement>(null)

  const articulo = (tipo?: string, mayuscula?: boolean): string => {
    const articulos: { [key: string]: string } = {
      foto: 'la',
      imagen: 'la',
      logo: 'el',
    }

    if (!tipo) return mayuscula ? 'La' : 'la'
    const articulo = articulos[tipo.toLowerCase()] || 'la'
    return mayuscula
      ? articulo.charAt(0).toUpperCase() + articulo.slice(1)
      : articulo
  }

  //aplicamos el CROP a la imagen seleccionada
  const showCroppedImage = async (
    transactionId: string,
    submitToken: string,
    validationToken: string
  ) => {
    if (!croppedAreaPixels || !dogImg) return

    const tipoImagen = tipoImagenCrop
    setLoading(true)

    try {
      const croppedImage = await getCroppedImg(
        tipoImagen,
        dogImg,
        croppedAreaPixels,
        rotation
      )
      await GuardarImagen(croppedImage, transactionId, {
        submitToken,
        validationToken,
      })
    } catch (e) {
      Alerta({
        mensaje: `No existe ${tipo}.`,
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  //Guardamos la imagen
  const GuardarImagen = async (
    croppedImage: string | null,
    transactionId: string,
    tokensActuales: { submitToken: string; validationToken: string }
  ) => {
    if (!croppedImage) return

    setLoading(true)
    const nombreImagenNuevo = uuid()
    const blob = await fetch(croppedImage).then((r) => r.blob())
    const file = new File([blob], `${nombreImagenNuevo}.${tipoImagenCrop}`, {
      type: `image/${tipoImagenCrop}`,
    })

    if (file.size > tamanioMaximo) {
      Alerta({
        mensaje: `${tipo} es demasiado grande ${convertirUnidad(file.size, 'bytes a MB')}. El tamaño máximo permitido 
                    es ${convertirUnidad(tamanioMaximo, 'bytes a MB')}`,
        variant: 'error',
      })
      setLoading(false)
      return
    }

    const formdata = new FormData()
    formdata.append('archivos', file)
    formdata.append('transactionId', transactionId)
    formdata.append('origen', origenValue)

    const extencion = optenerExtencionImagen(file.type)
    try {
      const resultado = await sesionPeticionDatos<UploadResponseModel>({
        tipo: 'post',
        url: `${Constantes.baseUrl}/storage/upload/${extencion}`,
        body: formdata,
        headers: {
          'X-Mosparo-Submit-Token': tokensActuales.submitToken,
          'X-Mosparo-Validation-Token': tokensActuales.validationToken,
          'file-origin': origenValue,
        },
        mostrarMensajeError: true,
      })

      if (resultado?.esCorrecto) {
        accionCorrectaGuardarImagen(
          {
            nombreImagenNuevo: resultado?.datos?.[0]?.uuid || '',
            tamanioBytes: file.size,
            tipoImagen: optenerExtencionImagen(file.type),
          },
          nombreImagenActual ? nombreImagenActual : null
        )
        if (resetMosparoRef.current) {
          resetMosparoRef.current()
        }
      }
    } finally {
      setOrigenValue(tipo)
      setLoading(false)
    }
  }

  const optenerExtencionImagen = (type: string) => {
    const match = type.match(/\/(jpg|jpeg|png)$/)
    return match ? match[1] : ''
  }

  // Función para manejar el cambio de imagen seleccionada por el usuario
  const cambioDeImagen = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0]
      const validImageTypes = ['image/jpeg', 'image/png']
      if (!validImageTypes.includes(file.type)) {
        Alerta({
          mensaje: `Seleccione ${articulo(tipo)} ${tipo} en formato JPEG, PNG o JPG.`,
          variant: 'error',
        })
        return
      }

      if (file.size > tamanioMaximo) {
        Alerta({
          mensaje: `${articulo(tipo, true)} ${tipo} es demasiado grande. El tamaño máximo permitido 
                      es ${convertirUnidad(tamanioMaximo, 'bytes a MB')}.`,
          variant: 'error',
        })
        return
      }

      const type = tipoImagen ? tipoImagen : optenerExtencionImagen(file.type)
      setTipoImagenCrop(type)
      const imageUrl = URL.createObjectURL(file)
      setRotation(0)
      setDogImg(imageUrl)
      setCrop({ x: 0, y: 0 })
      setZoom(1)
      setGuardadoPendiente(false)
    }
  }

  // Función para activar el input de archivo
  const activarInputDeArchivo = () => {
    document.getElementById('file-input')?.click()
  }

  const accionEliminarImagen = () => {
    if (accionCorrectaEliminarImagen) {
      if (nombreImagenActual) {
        accionCorrectaEliminarImagen(nombreImagenActual)
      } else {
        setRotation(0)
        setDogImg('')
        setCrop({ x: 0, y: 0 })
        setZoom(1)
        setGuardadoPendiente(false)
      }
    }
  }

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      if (imagenSrc) {
        const formatoImagen = imagenSrc.split('.').pop()?.toLowerCase()
        if (formatoImagen) {
          const validFormats = ['jpg', 'jpeg', 'png']
          if (validFormats.includes(formatoImagen))
            setTipoImagenCrop(formatoImagen)
        }
        const imgUrl = await obtenerImagenBlobURL(imagenSrc)

        setDogImg(imgUrl)
      }
      await delay(200)
      setLoading(false)
      setRenderizarCropper(true)
      setOrigenValue(tipo)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <FormMosparoFiles
      origenValue={origenValue}
      id={'files'}
      onSubmit={showCroppedImage}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: xs ? '100%' : '85vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <input
          type="file"
          id="file-input"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={cambioDeImagen}
        />

        <Box
          sx={{
            flexGrow: 1,
            p: 1.5,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              flexShrink: 0,
              display: 'flex',
            }}
          >
            <BotonesEdicionImagen
              id={id}
              tipo={tipo}
              zoom={zoom}
              rotation={rotation}
              loading={loading || !dogImg}
              botonesOcultar={botonesOcultar}
              formaSeleccionado={formaSeleccionado}
              aspectoSeleccionado={aspectoSeleccionado}
              accionEliminarImagen={accionEliminarImagen}
              activarInputDeArchivo={activarInputDeArchivo}
              setFormaSeleccionado={setFormaSeleccionado}
              setAspectoSeleccionado={setAspectoSeleccionado}
              setRotation={setRotation}
              setZoom={setZoom}
            />
          </Box>
          <Box
            sx={{
              position: 'relative',
              flexGrow: 1,
              minHeight: '250px',
            }}
          >
            <VistaDeImagenEdicion
              tipo={tipo}
              renderizarCropper={renderizarCropper}
              dogImg={dogImg}
              crop={crop}
              rotation={rotation}
              zoom={zoom}
              aspectoSeleccionado={aspectoSeleccionado}
              formaSeleccionado={formaSeleccionado}
              setRotation={setRotation}
              setZoom={setZoom}
              activarInputDeArchivo={activarInputDeArchivo}
              setCrop={setCrop}
              onCropComplete={onCropComplete}
              cambioDeImagen={cambioDeImagen}
              modificarTamanio={modificarTamanio}
            />
          </Box>
        </Box>

        <ProgresoLineal mostrar={loading || guardadoPendiente} />

        <Box
          sx={{
            display: 'flex',
            flexShrink: 0,
            borderTop: `1px solid ${theme.palette.divider}`,
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            p: 1,
          }}
        >
          <Button
            id={`cancelar-edicion-img-${id}`}
            variant={'outlined'}
            disabled={loading || guardadoPendiente}
            sx={{ mr: 1 }}
            size={'small'}
            onClick={accionCancelar}
            startIcon={<Icono color="inherit">close</Icono>}
          >
            <Typography noWrap>CANCELAR</Typography>
          </Button>

          <Button
            type="submit"
            ref={submitButtonRef}
            id={`guardar-img-${id}`}
            variant={'contained'}
            disabled={loading || !dogImg}
            size={'small'}
            startIcon={<Icono color="inherit">check</Icono>}
          >
            <Typography noWrap>
              {loading ? 'PROCESANDO...' : 'GUARDAR'}
            </Typography>
          </Button>
        </Box>
      </Box>
    </FormMosparoFiles>
  )
}
