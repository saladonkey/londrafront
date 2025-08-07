import { CustomDialog } from '@/components/modales/CustomDialog'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import { useMediaQuery, useTheme } from '@mui/material'
import { Box } from '@mui/system'
import { ReactNode, useState } from 'react'
import { Pane } from 'split-pane-react'
import SplitPane from 'split-pane-react/esm/SplitPane'
import 'split-pane-react/esm/themes/default.css'

type LayoutProps = {
  panelIzquierdo?: ReactNode
  panelPrincipal?: ReactNode
}

export const LayoutDoblePanel = ({
  panelIzquierdo,
  panelPrincipal,
}: LayoutProps) => {
  const theme = useTheme()
  const { modalVistaPrevia, cerrarModalVistaPrevia } = useHojaRuta()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const md = useMediaQuery(theme.breakpoints.down('md'))

  const [sizes, setSizes] = useState([100, '10%'])

  if (!md && panelIzquierdo && panelPrincipal) {
    return (
      <Box sx={{ height: '100%' }}>
        <SplitPane
          sashRender={() => <></>}
          split="vertical"
          sizes={sizes}
          onChange={setSizes}
        >
          <Pane minSize={'30%'} maxSize="70%">
            {panelIzquierdo}
          </Pane>
          <Pane minSize={50}>{panelPrincipal}</Pane>
        </SplitPane>
      </Box>
    )
  }

  return (
    <>
      <Box display={'flex'} flexDirection={'column'}>
        <Box display={'flex'} flexDirection={'row'}>
          {panelIzquierdo && (
            <Box
              display={'flex'}
              flexDirection={'column'}
              flexGrow={1}
              height={'100%'}
              width={!xs ? (panelPrincipal ? '30%' : '100%') : '100%'}
              overflow={'hidden'}
            >
              <Box sx={{ height: '100%' }}>{panelIzquierdo}</Box>
            </Box>
          )}
          {(!xs || !panelIzquierdo) && panelPrincipal && (
            <Box
              display={'flex'}
              flexDirection={'column'}
              flexGrow={2}
              overflow={'hidden'}
              width={panelIzquierdo ? '70%' : '100%'}
              height={'100%'}
            >
              <Box sx={{ height: '100%' }}>{panelPrincipal}</Box>
            </Box>
          )}
        </Box>
      </Box>

      {panelPrincipal && xs && panelIzquierdo && (
        <CustomDialog
          isOpen={modalVistaPrevia}
          handleClose={cerrarModalVistaPrevia}
          title={'Vista previa'}
        >
          <Box sx={{ height: '100%', overflow: 'auto' }}>{panelPrincipal}</Box>
        </CustomDialog>
      )}
    </>
  )
}
