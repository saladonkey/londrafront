import React, { ReactNode } from 'react'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { ActionBar, ActionBarItem } from './ActionBar'

interface LayoutProps {
  children: ReactNode
  rightPanel?: ReactNode
  actionList?: Array<ActionBarItem>
  tabList?: Array<ActionBarItem>
  loading?: boolean
  topHeaderHeight?: string
}

const Layout: React.FC<LayoutProps> = ({
  children,
  rightPanel,
  actionList,
  tabList,
  loading,
  topHeaderHeight,
}) => {
  const theme = useTheme()

  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const navBarHeight = xs ? '56px' : '65px'
  const navBarHeightExtra = topHeaderHeight || '0px'
  const rightPanelWidth = xs || sm ? '250px' : '350px'

  return (
    <div style={{ display: 'flex' }}>
      <Box
        style={{
          flex: 1,
          height: `calc(100vh - ${navBarHeight} - ${navBarHeightExtra})`,
          overflow: 'auto',
          background: 'none',
          borderRight: `solid ${theme.palette.divider} 1px`,
        }}
      >
        <ActionBar
          actions={actionList || []}
          tabs={tabList || []}
          hasRightPanel={Boolean(rightPanel)}
        />
        {loading ? <>Cargando...</> : children}
      </Box>

      {rightPanel && (
        <Box
          style={{
            width: rightPanelWidth,
            minWidth: rightPanelWidth,
            height: `calc(100vh - ${navBarHeight} - ${navBarHeightExtra})`,
            overflow: 'auto',
            background: 'none',
          }}
        >
          {loading ? <>Cargando...</> : rightPanel}
        </Box>
      )}
    </div>
  )
}

export default Layout
