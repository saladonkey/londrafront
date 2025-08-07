import { Box, Button, Tab, Tabs, useMediaQuery, useTheme } from '@mui/material'
import { Fragment, useState } from 'react'
import { Icono } from '@/components/Icono'
import { IconoTooltip } from '@/components/botones/IconoTooltip'

export const ToolbarHeight = '75px'

export type ActionBarItem = {
  icono: string
  label: string
  selected?: boolean
  onClick?: () => Promise<boolean>
  disabled?: boolean
  variant?: 'text' | 'outlined' | 'contained'
}

type Props = {
  tabs: Array<ActionBarItem>
  actions: Array<ActionBarItem>
  hasRightPanel?: boolean
}

export const ActionBar = (props: Props) => {
  const [tabIndex, setTabIndex] = useState(0)
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  const handleTabChange = async (
    event: React.SyntheticEvent,
    newTabIndex: number
  ) => {
    let success = true
    const clickAction = props.tabs[newTabIndex].onClick
    if (clickAction) {
      success = await clickAction()
    }
    if (success) {
      setTabIndex(newTabIndex)
    }
  }

  if (props.actions.length === 0 && props.tabs.length === 0) {
    return <></>
  }

  return (
    <>
      <Box
        display={'flex'}
        flexDirection={'row'}
        alignItems={'center'}
        sx={{ borderBottom: `solid ${theme.palette.divider} 1px` }}
      >
        <Box>
          <Tabs value={tabIndex} onChange={handleTabChange}>
            {props.tabs.map((tab, tabIndex) => {
              return (
                <Tab
                  key={tabIndex}
                  label={tab.label}
                  disabled={tab.disabled}
                  icon={<Icono color="inherit">{tab.icono}</Icono>}
                  style={{ width: xs ? 4 : 'unset' }}
                />
              )
            })}
          </Tabs>
        </Box>
        <Box
          marginLeft={'auto'}
          paddingRight={2}
          paddingLeft={2}
          display={'flex'}
        >
          {props.actions.map((action, actionIndex) => {
            if (xs || sm) {
              return (
                <Box key={actionIndex} marginRight={1}>
                  <IconoTooltip
                    id={action.label}
                    name={action.label}
                    titulo={action.label}
                    accion={() => {
                      if (action.onClick) {
                        action.onClick()
                      }
                    }}
                    icono={action.icono}
                  />
                </Box>
              )
            }
            return (
              <Fragment key={actionIndex}>
                <Button
                  sx={{ marginLeft: 2 }}
                  variant={action.variant || 'contained'}
                  disabled={action.disabled}
                  onClick={() => {
                    if (action.onClick) {
                      action.onClick()
                    }
                  }}
                  startIcon={<Icono color="inherit">{action.icono}</Icono>}
                >
                  {action.label}
                </Button>
              </Fragment>
            )
          })}
        </Box>
      </Box>
    </>
  )
}
