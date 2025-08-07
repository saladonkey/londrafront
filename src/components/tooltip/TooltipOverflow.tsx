import { Box, SxProps, Typography } from '@mui/material'
import { TooltipCustom } from './TooltipCustom'
import { InfoOutlined, SvgIconComponent } from '@mui/icons-material'
import { useEffect, useRef, useState } from 'react'
import { Theme } from '@emotion/react'

type TooltipOverflowProps = {
  safari?: boolean
  text: string
  title?: React.ReactNode
  IconComponent?: SvgIconComponent // iconos de mui: https://mui.com/material-ui/material-icons
  cortarPalabra?: boolean
  mostrarIcono?: boolean
  limiteCaracter?: number
  fontWeight?: number | string
  fontSize?: number | string
  placement?:
    | 'top-start'
    | 'top'
    | 'top-end'
    | 'right-start'
    | 'right'
    | 'right-end'
    | 'bottom-start'
    | 'bottom'
    | 'bottom-end'
    | 'left-start'
    | 'left'
    | 'left-end'
  sx?: SxProps<Theme>
  colorIcon?: 'error' | 'info' | 'inherit' | 'primary'
  textVariant?:
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'subtitle1'
    | 'subtitle2'
    | 'body1'
    | 'body2'
}

export const TooltipOverflow: React.FC<TooltipOverflowProps> = ({
  safari = false,
  text,
  limiteCaracter,
  fontWeight,
  fontSize,
  placement = 'top',
  title = text,
  IconComponent = InfoOutlined,
  cortarPalabra = false,
  mostrarIcono = true,
  colorIcon = 'inherit',
  textVariant,
  sx,
}) => {
  const typographyRef = useRef<HTMLDivElement>(null)
  const [viewTooltip, setViewTooltip] = useState<boolean>(false)
  const [newText, setNewText] = useState(text)

  //caso cuando se asigna limite de caracteres y que las palabras sean completas
  const formatDateDescription = (
    text: string,
    limiteCaracter: number
  ): string => {
    if (text.length > limiteCaracter) {
      const lastSpaceIndex = text.lastIndexOf(' ', limiteCaracter)
      if (lastSpaceIndex !== -1) {
        return text.substring(0, lastSpaceIndex) + '...'
      }
    }
    return text
  }

  //funciona para recortar la cadena y que se muestren palabras completas
  const handleResize = () => {
    const typographyElement = typographyRef.current
    if (typographyElement) {
      setTimeout(() => {
        const isOverflowing =
          typographyElement.scrollWidth > typographyElement.clientWidth
        if (isOverflowing) {
          setViewTooltip(true)
          const slicedText = text
            .slice(
              0,
              Math.floor(
                text.length *
                  (typographyElement.clientWidth /
                    typographyElement.scrollWidth)
              )
            )
            .slice(0, -5)
          const lastSpaceIndex = slicedText.lastIndexOf(' ')
          let newText = slicedText
          if (lastSpaceIndex !== -1) {
            newText = slicedText.substring(0, lastSpaceIndex)
          }
          setNewText(newText + '...')
        } else {
          setViewTooltip(false)
          setNewText(text)
        }
      }, 150)
    }
  }

  //funciona para ocultar el typography que no se utiliza
  const getHiddenStyles = () => ({
    position: 'absolute',
    opacity: 0,
    pointerEvents: 'none',
    visibility: 'hidden',
  })

  //funciona para ocultar el typography que no se utiliza sin icono
  const getHiddenStylesNoIcono = () => ({
    ...(sx ? sx : {}),
    position: 'absolute',
    opacity: 0,
    pointerEvents: 'none',
    visibility: 'hidden',
    colorIcon,
  })

  //renderizador del icono de información para desplegar el tooltip
  const renderIconBox = () => (
    <Box alignItems={'center'}>
      <TooltipCustom
        placement={placement}
        title={title}
        closeDelayDispositivoTactil={3000}
      >
        <IconComponent
          color={colorIcon}
          sx={{ cursor: 'pointer', mb: '-3px' }}
        />
      </TooltipCustom>
    </Box>
  )

  //contenido del tooltip para renderizar el texto junto con el icono para esos casos
  const renderContenidoTooltip = () => {
    return (
      <Box
        sx={{
          position: safari ? 'initial' : 'relative',
          width: '100%',
          ...(!mostrarIcono ? { cursor: 'pointer' } : {}),
        }}
      >
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            ...(!cortarPalabra ? getHiddenStyles() : {}),
          }}
        >
          <Typography
            noWrap
            ref={typographyRef}
            mr={'auto'}
            fontWeight={fontWeight}
            fontSize={fontSize}
            variant={textVariant}
            sx={sx}
          >
            {text}
          </Typography>
          {viewTooltip && mostrarIcono && renderIconBox()}
        </Box>
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            ...(cortarPalabra ? getHiddenStyles() : {}),
          }}
        >
          <Typography
            noWrap
            mr={'auto'}
            fontWeight={fontWeight}
            fontSize={fontSize}
            variant={textVariant}
            sx={sx}
          >
            {newText}
          </Typography>
          {viewTooltip && mostrarIcono && renderIconBox()}
        </Box>
      </Box>
    )
  }

  //pregunta si el ancho de la pantalla cambio y realizar la operación para obtener la nueva cadena
  useEffect(() => {
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  //para cuando se carga la pagina
  useEffect(() => {
    handleResize()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (limiteCaracter) {
    //caso cuando existe el limite de caracteres
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <Typography
          noWrap
          mr={'auto'}
          fontWeight={fontWeight}
          fontSize={fontSize}
          variant={textVariant}
          sx={sx}
        >
          {formatDateDescription(text, limiteCaracter)}
        </Typography>
        {text.length > limiteCaracter && renderIconBox()}
      </Box>
    )
  } else {
    //si no existe un limite de caracteres
    return mostrarIcono ? (
      renderContenidoTooltip()
    ) : (
      <>
        <TooltipCustom
          placement={placement}
          title={title}
          closeDelayDispositivoTactil={3000}
          mostrarTooltip={viewTooltip}
        >
          <Typography
            noWrap
            ref={typographyRef}
            mr={'auto'}
            fontWeight={fontWeight}
            fontSize={fontSize}
            variant={textVariant}
            sx={{
              cursor: 'pointer',
              ...(!cortarPalabra ? getHiddenStylesNoIcono() : {}),
            }}
          >
            {text}
          </Typography>
        </TooltipCustom>

        <TooltipCustom
          placement={placement}
          title={title}
          closeDelayDispositivoTactil={3000}
          mostrarTooltip={viewTooltip}
        >
          <Typography
            noWrap
            mr={'auto'}
            fontWeight={fontWeight}
            fontSize={fontSize}
            variant={textVariant}
            sx={{
              cursor: 'pointer',
              ...(cortarPalabra ? getHiddenStylesNoIcono() : {}),
            }}
          >
            {newText}
          </Typography>
        </TooltipCustom>
      </>
    )
  }
}
