import { Box, Tab, Tabs, Typography, useTheme } from '@mui/material'
import { Icono } from '../Icono'
import { AccionItem } from '@/types/hojaRutaTypes'
import { ListaAcciones } from '../datatable/ListaAcciones'

export type TipoAccion = 'tooltip' | 'boton'

export type TabNavegacionItem = {
  label: string
  icon?: string
  onClick?: () => void
}

type Props = {
  items: TabNavegacionItem[]
  ocultarIconos?: boolean
  itemSeleccionado?: number
  onChange?: (newTabIndex: number) => Promise<boolean>
  justifyContent?: 'left' | 'right' | 'center'
  scrollable?: boolean
  loading?: boolean
  acciones?: AccionItem[]
  cantidadAccionesVisible?: number
}

export const TabNavegacion = ({
  items,
  ocultarIconos,
  itemSeleccionado,
  onChange,
  justifyContent = 'center',
  scrollable = true,
  acciones,
  cantidadAccionesVisible = 9,
  loading,
}: Props) => {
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

  const renderTabs = () => (
    <Box
      width={'100%'}
      sx={{
        display: 'flex',
        justifyContent,
        alignItems: 'center',
      }}
    >
      <Tabs
        value={itemSeleccionado}
        onChange={handleTabChange}
        variant={scrollable ? 'scrollable' : undefined}
        scrollButtons
        allowScrollButtonsMobile
        aria-label="scrollable force tabs"
      >
        {items.map((item, itemIndex) => (
          <Tab
            key={itemIndex}
            label={
              <Box>
                {item.icon && (
                  <Icono
                    fontSize={'small'}
                    sx={{ m: 0, p: 0, overflow: 'hidden', height: '16px' }}
                  >
                    {item.icon}
                  </Icono>
                )}
                <Typography
                  variant="body2"
                  component={'span'}
                  sx={{ ml: item.icon ? 1 : 0 }}
                >
                  {item.label}
                </Typography>
              </Box>
            }
            icon={
              ocultarIconos || !item.icon ? undefined : (
                <Icono>{item.icon}</Icono>
              )
            }
            sx={{
              borderBottom: `2px solid ${theme.palette.background.default}`,
              '&:hover': {
                color: theme.palette.primary.main,
              },
            }}
          />
        ))}
      </Tabs>
    </Box>
  )

  if (acciones?.length === 0) {
    return <>{renderTabs()}</>
  }

  return (
    <Box display={'flex'}>
      <Box>{renderTabs()}</Box>
      <Box ml={'auto'} pr={'12px'}>
        <ListaAcciones
          name="acciones-tab-navegacion"
          acciones={acciones || []}
          cantidadAccionesVisible={cantidadAccionesVisible}
          loading={loading}
          variant={'standard'}
        />
      </Box>
    </Box>
  )
}
