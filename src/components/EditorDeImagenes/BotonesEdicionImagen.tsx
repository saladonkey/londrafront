import {
  alpha,
  Box,
  Button,
  ButtonGroup,
  Menu,
  MenuItem,
  Slider,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useState } from 'react'
import { Icono } from '../Icono'

export type ButtonEdicionImgType =
  | 'subir'
  | 'recortar'
  | 'rotar'
  | 'aspecto'
  | 'forma'
  | 'eliminar'
  | 'rotarDerecha'
  | 'rotarIzquierda'

export type AspectoEdicionImagen =
  | '1:1'
  | '4:3'
  | '16:9'
  | '3:2'
  | '2:1'
  | '21:9'
  | '9:16'

const menuItemsForma = [
  { id: 'item-Redondo-edicion', label: 'Redondo', value: 'round' },
  { id: 'item-Cuadrado-edicion', label: 'Cuadrado', value: 'rect' },
]
const menuItemsAspecto = [
  { id: 'aspect-1-1-edicion', label: '1:1', value: '1:1' },
  { id: 'aspect-4-3-edicion', label: '4:3', value: '4:3' },
  { id: 'aspect-16-9-edicion', label: '16:9', value: '16:9' },
  { id: 'aspect-3-2-edicion', label: '3:2', value: '3:2' },
  { id: 'aspect-2-1-edicion', label: '2:1', value: '2:1' },
  { id: 'aspect-21-9-edicion', label: '21:9', value: '21:9 ' },
  { id: 'aspect-9-16-edicion', label: '9:16', value: '9:16' },
]

type BotonesEdicionProps = {
  id: string
  loading: boolean
  rotation: number
  zoom: number
  formaSeleccionado: string
  aspectoSeleccionado: AspectoEdicionImagen
  tipo?: string
  botonesOcultar?: ButtonEdicionImgType[]
  setRotation: (value: number) => void
  setZoom: (value: number) => void
  accionEliminarImagen: () => void
  activarInputDeArchivo: () => void
  setFormaSeleccionado: (value: string) => void
  setAspectoSeleccionado: (value: AspectoEdicionImagen) => void
}

export const BotonesEdicionImagen = ({
  id,
  loading,
  rotation,
  zoom,
  formaSeleccionado,
  aspectoSeleccionado,
  botonesOcultar,
  setRotation,
  accionEliminarImagen,
  activarInputDeArchivo,
  setZoom,
  setFormaSeleccionado,
  setAspectoSeleccionado,
  tipo,
}: BotonesEdicionProps) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [botonSeleccionado, setBotonSeleccionado] =
    useState<ButtonEdicionImgType>()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [menuType, setMenuType] = useState<'forma' | 'aspecto' | null>(null)

  const rotarIzquierdaImg = () => {
    const value = (rotation - 90) % 360
    setRotation(value)
  }

  const rotarDerechaImg = () => {
    const value = (rotation + 90 + 360) % 360
    setRotation(value)
  }

  const buttonConfig: Record<
    ButtonEdicionImgType,
    {
      icon: string
      label: string
      accion: (event: React.MouseEvent<HTMLButtonElement>) => void
    }
  > = {
    subir: {
      icon: 'drive_folder_upload',
      label: 'Subir',
      accion: activarInputDeArchivo,
    },
    recortar: {
      icon: 'crop',
      label: 'Recortar',
      accion: () => seleccionarBotonCrop('recortar'),
    },
    rotar: {
      icon: 'crop_rotate',
      label: 'Rotar',
      accion: () => seleccionarBotonCrop('rotar'),
    },

    rotarIzquierda: {
      icon: 'rotate_90_degrees_ccw',
      label: 'Rotar izq',
      accion: rotarIzquierdaImg,
    },

    rotarDerecha: {
      icon: 'rotate_90_degrees_cw',
      label: 'Rotar der',
      accion: rotarDerechaImg,
    },
    aspecto: {
      icon: 'aspect_ratio',
      label: 'Aspecto',
      accion: (event) => seleccionarMenu(event, 'aspecto'),
    },
    forma: {
      icon: 'swap_horiz',
      label: 'Forma',
      accion: (event) => seleccionarMenu(event, 'forma'),
    },
    eliminar: {
      icon: 'delete',
      label: 'Eliminar',
      accion: accionEliminarImagen,
    },
  }

  const shouldRenderButton = (
    key: ButtonEdicionImgType,
    botonesOcultar?: ButtonEdicionImgType[]
  ) => !botonesOcultar?.includes(key)

  const seleccionarBotonCrop = (button: ButtonEdicionImgType) => {
    setBotonSeleccionado(button)
  }

  const seleccionarMenu = (
    event: React.MouseEvent<HTMLButtonElement>,
    type: 'forma' | 'aspecto'
  ) => {
    setAnchorEl(event.currentTarget)
    setMenuType(type)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  const handleMenuItemClick = (option?: string) => {
    if (option) setFormaSeleccionado(option)
    setAnchorEl(null) // Cierra el menú al seleccionar una opción
  }
  const handleAspectoMenuItemClick = (aspecto?: string) => {
    if (aspecto) setAspectoSeleccionado(aspecto as AspectoEdicionImagen)
    setAnchorEl(null) // Cierra el menú al seleccionar una opción
  }

  const renderMenu = (
    menuId: string,
    items: { id: string; label: string; value: string }[],
    onClick: (value?: string) => void,
    selectedValue?: string
  ) => (
    <Menu
      id={menuId}
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={handleClose}
      MenuListProps={{
        'aria-labelledby': 'basic-button',
      }}
    >
      {items.map((item) => (
        <MenuItem
          key={item.id}
          id={item.id}
          sx={{
            bgcolor:
              selectedValue === item.value
                ? alpha(theme.palette.primary.main, 0.3)
                : {},
          }}
          onClick={() => onClick(item.value)}
        >
          {item.label}
        </MenuItem>
      ))}
    </Menu>
  )

  return (
    <Box
      sx={{
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        position: 'relative',
        display: 'flex',
      }}
    >
      <ButtonGroup color="primary" aria-label="outlined primary button group">
        {Object.entries(buttonConfig)
          .filter(([key]) =>
            shouldRenderButton(key as ButtonEdicionImgType, botonesOcultar)
          )
          .map(([key, { icon, label, accion }]) => (
            <Button
              disabled={key === 'subir' ? false : loading}
              key={`id-edicion-${key}-${id}`}
              id={`id-edicion-${key}-${id}`}
              sx={{
                borderRadius: 1.5,
                display: 'flex',
                flexDirection: 'column',
                m: 0,
                py: 0,
                px: 0.5,
                pt: 0.5,
              }}
              onClick={accion}
              variant={botonSeleccionado === key ? 'contained' : 'outlined'}
              color={key === 'eliminar' ? 'error' : 'primary'}
            >
              <Icono color={'inherit'}>{icon}</Icono>
              <Typography variant={'caption'} sx={{ minWidth: '45px' }}>
                {label} {label === 'Subir' ? tipo : ''}
              </Typography>
            </Button>
          ))}
      </ButtonGroup>
      {/* Menú de forma */}
      {menuType === 'forma' &&
        renderMenu(
          `menu-forma-${id}`,
          menuItemsForma,
          handleMenuItemClick,
          formaSeleccionado
        )}

      {menuType === 'aspecto' &&
        renderMenu(
          `menu-aspecto-${id}`,
          menuItemsAspecto,
          handleAspectoMenuItemClick,
          aspectoSeleccionado
        )}
      <Box sx={{ width: xs ? '90%' : '70%', mt: 1 }}>
        {botonSeleccionado === 'recortar' && (
          <Slider
            id={`slide-recortar-${id}`}
            value={zoom}
            disabled={loading}
            min={1}
            max={3}
            step={0.2}
            aria-labelledby={'Recortar'}
            onChange={(e, value) => {
              setZoom(value as number)
            }}
            shiftStep={0.3}
            marks
          />
        )}

        {botonSeleccionado === 'rotar' && (
          <Slider
            id={`slide-rotar-${id}`}
            value={rotation}
            disabled={loading}
            min={0}
            max={360}
            step={20}
            aria-labelledby={'Rotar'}
            onChange={(e, value) => {
              setRotation(value as number)
            }}
            shiftStep={10}
            marks
          />
        )}
      </Box>
    </Box>
  )
}
