import React, { ReactElement } from 'react'
import { Box, Tab, Tabs, Typography, useTheme } from '@mui/material'
import { BORDER_RADIUS_TITULO, Constantes } from '@/config/Constantes'
import ProgresoLineal from '../progreso/ProgresoLineal'
import { TabNavegacionItem } from './TabNavegacion'
import { Icono } from '../Icono'
import { AccionItem } from '@/types/hojaRutaTypes'
import { ListaAcciones } from '../datatable/ListaAcciones'
import { TextoTruncado } from '../etiquetaContenido/TextoTruncado'

import { SxProps, Theme } from '@mui/material'

export const fondoBannerGrayscale = (theme: Theme): SxProps<Theme> => ({
  backgroundColor:
    theme.palette.mode === 'dark'
      ? theme.palette.background.paper
      : theme.palette.primary.main,
  backgroundImage: `url(${Constantes.sitePath}/img/mask-banner-grayscale.png)`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'center center',
  backgroundSize: 'cover',
  borderBottom: `solid ${
    theme.palette.mode === 'dark' ? theme.palette.primary.main : 'transparent'
  } 0px`,
})

type Props = {
  tituloPrincipal?: string | ReactElement
  acciones?: AccionItem[]
  cantidadAccionesVisible?: number
  loading?: boolean
  itemSeleccionado?: number
  items: TabNavegacionItem[]
  onChange?: (newTabIndex: number) => Promise<boolean>
  ocultarIconos?: boolean
  scrollable?: boolean
  justifyContent?: 'left' | 'right' | 'center'
  flexDirectionColumn?: boolean
  flexWrap?: boolean
  ocultarFondo?: boolean
}

export const TabNavegacionV2: React.FC<Props> = ({
  items,
  acciones,
  cantidadAccionesVisible = 9,
  loading,
  itemSeleccionado,
  onChange,
  ocultarIconos,
  justifyContent = 'left',
  scrollable,
  tituloPrincipal,
  flexDirectionColumn,
  flexWrap,
  ocultarFondo,
}) => {
  const theme = useTheme()

  const handleTabChange = async (
    event: React.SyntheticEvent,
    newTabIndex: number
  ) => {
    const onItemClick = items[newTabIndex].onClick
    if (onItemClick) onItemClick()
    if (onChange) {
      await onChange(newTabIndex)
    }
  }

  const renderTabs = () => {
    const isDarkMode = theme.palette.mode === 'dark'

    const tabStyles = {
      minHeight: '30px',
      minWidth: '30px',
      p: 0,
      m: 0,
    }

    const tabIndicatorStyles = {
      height: '3px',
      borderRadius: '5px',
      bottom: 0,
    }

    const getTabColor = (selected: boolean) => ({
      color: ocultarFondo
        ? theme.palette.primary.main
        : theme.palette.getContrastText(theme.palette.primary.main),
      fontWeight: selected ? 'bold' : 'inherit',
    })

    const renderLabel = (item: any) => (
      <Box px={1}>
        {item.icon && (
          <Icono
            fontSize="small"
            sx={{ m: 0, p: 0, overflow: 'hidden', height: '16px' }}
          >
            {item.icon}
          </Icono>
        )}
        <Typography
          variant="body2"
          component="span"
          fontWeight="inherit"
          sx={{ ml: item.icon ? 1 : 0 }}
        >
          {item.label}
        </Typography>
      </Box>
    )

    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent,
          width: '100%',
          alignItems: 'center',
          opacity: loading ? 0.5 : 1,
          pointerEvents: loading ? 'none' : 'auto',
        }}
      >
        <Tabs
          value={itemSeleccionado}
          sx={{
            minHeight: '30px',
            '& .MuiTab-root': tabStyles,
            '& .MuiTabs-indicator': tabIndicatorStyles,
          }}
          onChange={handleTabChange}
          variant={scrollable ? 'scrollable' : undefined}
          scrollButtons={scrollable ? 'auto' : undefined}
          allowScrollButtonsMobile
          aria-label="force tabs"
          TabIndicatorProps={
            isDarkMode
              ? undefined
              : {
                  sx: {
                    backgroundColor: ocultarFondo
                      ? theme.palette.primary.main
                      : 'white',
                    height: '3px',
                    p: 0,
                    m: 0,
                  },
                }
          }
        >
          {items.map((item, index) => (
            <Tab
              key={index}
              sx={
                isDarkMode
                  ? undefined
                  : {
                      m: 0,
                      p: 0,
                      color: ocultarFondo
                        ? theme.palette.text.secondary
                        : theme.palette.grey[200],
                      '&.Mui-selected': getTabColor(true),
                    }
              }
              label={renderLabel(item)}
              icon={
                ocultarIconos || !item.icon ? undefined : (
                  <Icono>{item.icon}</Icono>
                )
              }
            />
          ))}
        </Tabs>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        border: `solid ${theme.palette.divider} 1px`,
        position: 'relative',
        width: '100%',
        height: flexWrap ? {} : flexDirectionColumn ? '130px' : '90px',
        overflow: 'hidden',
        borderBottom: 'unset',
        borderTopLeftRadius: BORDER_RADIUS_TITULO,
        borderTopRightRadius: BORDER_RADIUS_TITULO,
      }}
    >
      <Box
        width={'100%'}
        height={'100%'}
        sx={{
          ...(!ocultarFondo && fondoBannerGrayscale(theme)),
        }}
      >
        <Box
          sx={{
            py: 1,
            gap: 1,
            width: '100%',
            justifyContent,
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            px: { xs: 1, sm: 2 },
            flexWrap: flexWrap ? 'wrap' : 'nowrap',
            flexDirection: !flexWrap && flexDirectionColumn ? 'column' : 'row',
          }}
        >
          <Box
            width={
              !flexWrap
                ? flexDirectionColumn
                  ? '100%'
                  : `calc(100% - ${acciones && acciones.length > 0 ? `${42 * acciones.length}px` : '0px'})`
                : {}
            }
            maxWidth={'100%'}
          >
            <Box
              sx={{
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                color:
                  theme.palette.mode === 'dark'
                    ? theme.palette.grey[200]
                    : theme.palette.getContrastText(theme.palette.primary.main),
              }}
            >
              <Box>
                {tituloPrincipal && typeof tituloPrincipal === 'string' && (
                  <TextoTruncado
                    text={tituloPrincipal}
                    contenidoLineas={1}
                    variant="h6"
                  />
                )}
                {tituloPrincipal &&
                  typeof tituloPrincipal !== 'string' &&
                  tituloPrincipal}
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                {renderTabs()}
              </Box>
            </Box>
          </Box>

          {acciones && acciones.length > 0 && (
            <Box ml={'auto'}>
              <ListaAcciones
                name="acciones-tab-navegacion"
                acciones={acciones || []}
                cantidadAccionesVisible={cantidadAccionesVisible}
                loading={loading}
                variant={'standard'}
              />
            </Box>
          )}
        </Box>

        {!ocultarFondo && (
          <Box position={'absolute'} height={4} bottom={0} left={0} right={0}>
            {loading && <ProgresoLineal />}
          </Box>
        )}
      </Box>
    </Box>
  )
}
