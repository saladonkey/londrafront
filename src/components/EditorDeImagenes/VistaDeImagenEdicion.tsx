import {
  alpha,
  Box,
  IconButton,
  Skeleton,
  Theme,
  Typography,
  useTheme,
} from '@mui/material'
import { ChangeEvent, DragEvent, useState } from 'react'
import { Icono } from '../Icono'
import { Area, Point } from 'react-easy-crop'
import { AspectoEdicionImagen } from './BotonesEdicionImagen'

import dynamic from 'next/dynamic'
import { boxShadowCustom } from '../botones/BotonCardConEstilo'
const Cropper = dynamic(
  () => import('react-easy-crop').then((mod) => mod.default),
  { ssr: false }
)

const baseUploadingStyle = (theme: Theme) => ({
  backgroundColor: alpha(theme.palette.primary.main, 0.15),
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
  border: `4px dashed ${alpha(theme.palette.primary.main, 0.5)}`,
  '@keyframes move': {
    '0%': { backgroundPosition: '0 0' },
    '100%': { backgroundPosition: '50px 50px' },
  },
})

type VistaDeImagenEdicionProps = {
  tipo: string
  renderizarCropper: boolean
  dogImg: string
  crop: Point
  rotation: number
  zoom: number
  aspectoSeleccionado: AspectoEdicionImagen
  formaSeleccionado: string
  setRotation: (value: number) => void
  setZoom: (value: number) => void
  activarInputDeArchivo: () => void
  setCrop: (value: Point) => void
  onCropComplete: (croppedArea: Area, croppedAreaPixels: Area) => void
  cambioDeImagen: (event: React.ChangeEvent<HTMLInputElement>) => void
  modificarTamanio?: boolean
}
type IconoZoomImgProps = {
  icono: string
  acccionBoton: () => void
  loading?: boolean
}
export const IconoZoomEdicionImagen = ({
  icono,
  loading,
  acccionBoton,
}: IconoZoomImgProps) => {
  const theme = useTheme()

  return (
    <IconButton
      aria-label="delete"
      size="large"
      sx={{
        bgcolor: loading ? theme.palette.divider : theme.palette.grey[900],
        borderRadius: '10px',
        border: `1px solid ${theme.palette.divider}`,
        boxShadow: boxShadowCustom(theme, 0.3),
        '&:hover': {
          bgcolor: loading ? theme.palette.divider : theme.palette.primary.dark,
          color: '#fff',
          transition:
            'transform 0.3s ease-in-out, background-color 0.3s ease-in-out',
        },
      }}
      onClick={loading ? undefined : acccionBoton}
    >
      <Icono fontSize={'small'} color={'inherit'}>
        {icono}
      </Icono>
    </IconButton>
  )
}

export const VistaDeImagenEdicion = ({
  tipo,
  renderizarCropper,
  dogImg,
  rotation,
  zoom,
  aspectoSeleccionado,
  formaSeleccionado,
  crop,
  setRotation,
  setZoom,
  activarInputDeArchivo,
  setCrop,
  onCropComplete,
  cambioDeImagen,
  modificarTamanio,
}: VistaDeImagenEdicionProps) => {
  const theme = useTheme()
  const isDarkMode = theme.palette.mode === 'dark'
  const [isDragging, setIsDragging] = useState<boolean>(false)

  const [cropSize, setCropSize] = useState({ width: 200, height: 200 })

  const lightModeBackground = `
  linear-gradient(45deg, #ccc 25%, transparent 25%), 
  linear-gradient(-45deg, #ccc 25%, transparent 25%),
  linear-gradient(45deg, transparent 75%, #ccc 75%), 
  linear-gradient(-45deg, transparent 75%, #ccc 75%)`

  const darkModeBackground = `
  linear-gradient(45deg, #666 25%, transparent 25%), 
  linear-gradient(-45deg, #666 25%, transparent 25%),
  linear-gradient(45deg, transparent 75%, #666 75%), 
  linear-gradient(-45deg, transparent 75%, #666 75%)`

  const containerStyle = {
    backgroundImage: isDarkMode ? darkModeBackground : lightModeBackground,
    backgroundSize: '20px 20px',
    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
  }

  const styles = {
    baseStyle: {
      display: 'flex',
      borderRadius: 2,
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      width: '100%',
      transition: 'background-color 0.3s, border-color 0.3s',
      '&:hover': {
        bgcolor: alpha(theme.palette.primary.main, 0.1),
        borderColor: alpha(theme.palette.primary.main, 0.5),
      },
    },
    uploadingStyle: baseUploadingStyle(theme),
  }

  const conversion = (ratio: string): number => {
    const [width, height] = ratio.split(':').map(Number)
    return width / height
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      cambioDeImagen({ target: { files } } as ChangeEvent<HTMLInputElement>)
    }
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  //renderizado de Cropper IMG
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        border: `2px dashed ${isDragging ? {} : alpha(theme.palette.primary.main, 1)}`,
        bgcolor: dogImg ? theme.palette.divider : {},
      }}
    >
      {dogImg && (
        <Box
          sx={{
            width: 'auto',
            height: 'auto',
            position: 'absolute',
            top: '50%',
            right: 0,
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1,
            alignItems: 'center',
            pr: '10px',
          }}
        >
          <Box pb={0.5}>
            <IconoZoomEdicionImagen
              acccionBoton={() => {
                setZoom(zoom + 0.3)
              }}
              icono={'add'}
              loading={zoom >= 3 ? true : false}
            />
          </Box>

          <Box pt={0.5}>
            <IconoZoomEdicionImagen
              acccionBoton={() => {
                setZoom(zoom - 0.3)
              }}
              icono={'remove'}
              loading={zoom <= 1 ? true : false}
            />
          </Box>
        </Box>
      )}

      {renderizarCropper ? (
        dogImg ? (
          <>
            <Cropper
              image={dogImg}
              crop={crop}
              rotation={rotation}
              zoom={zoom}
              aspect={
                aspectoSeleccionado ? conversion(aspectoSeleccionado) : 4 / 4
              }
              {...(modificarTamanio && {
                cropSize,
              })}
              cropShape={formaSeleccionado as 'round' | 'rect'}
              onRotationChange={setRotation}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              minZoom={1}
              maxZoom={3}
              zoomSpeed={5}
              style={{
                containerStyle,
                mediaStyle: {},
                cropAreaStyle: {},
              }}
              classes={{}}
              restrictPosition={false}
              mediaProps={{}}
              cropperProps={{}}
              keyboardStep={1}
            />
            {modificarTamanio && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  bgcolor: 'rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '5px',
                }}
              >
                <Typography
                  sx={{
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    marginRight: '5px',
                  }}
                >
                  Alto:
                </Typography>
                <input
                  type="range"
                  min="1"
                  max="500"
                  step="0.1"
                  value={cropSize.height}
                  onChange={(e) =>
                    setCropSize({
                      width: cropSize.width,
                      height: Number(e.target.value),
                    })
                  }
                  style={{
                    width: '100%',
                    height: '10px',
                    cursor: 'pointer',
                    borderRadius: '5px',
                  }}
                />
                <Typography
                  sx={{
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    marginRight: '5px',
                  }}
                >
                  Ancho:
                </Typography>
                <input
                  type="range"
                  min="1"
                  max="700"
                  step="0.1"
                  value={cropSize.width}
                  onChange={(e) => {
                    const newWidth = Number(e.target.value)
                    const newHeight = cropSize.height

                    setCropSize({ width: newWidth, height: newHeight })

                    if (newWidth > 500) {
                      const zoomFactor = 1 - (newWidth - 500) / 300
                      setZoom(Math.max(0.1, zoomFactor))
                    } else {
                      setZoom(1)
                    }
                  }}
                  style={{
                    width: '100%',
                    height: '10px',
                    cursor: 'pointer',
                    borderRadius: '5px',
                  }}
                />
              </Box>
            )}
          </>
        ) : (
          <Box
            sx={{
              ...styles.baseStyle,
              ...(isDragging && styles.uploadingStyle),
            }}
            onClick={activarInputDeArchivo}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragLeave={handleDragLeave}
          >
            <Icono sx={{ fontSize: '80px' }}>
              {isDragging ? 'file_upload' : 'cloud_upload'}
            </Icono>
            <Typography
              sx={{
                maxWidth: '80%',
                textAlign: 'center',
              }}
            >
              {isDragging
                ? `Suelta tu ${tipo} aquí para cargarla.`
                : `Haz clic aquí o arrastra y suelta tu ${tipo} para cargarla.`}
            </Typography>
          </Box>
        )
      ) : (
        <Skeleton
          variant="rectangular"
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        />
      )}
    </Box>
  )
}
