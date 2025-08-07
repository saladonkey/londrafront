import { Box } from '@mui/system'
import { ReactNode } from 'react'

type LayoutProps = {
  panelPrincipal: ReactNode
}

export const LayoutSimplePanel = ({ panelPrincipal }: LayoutProps) => {
  return (
    <>
      <Box display={'flex'} flexDirection={'column'}>
        <Box display={'flex'} flexDirection={'row'}>
          <Box
            display={'flex'}
            flexDirection={'column'}
            flexGrow={2}
            overflow={'hidden'}
            width={'100%'}
            height={'100%'}
          >
            <Box sx={{ height: '100%' }}>{panelPrincipal}</Box>
          </Box>
        </Box>
      </Box>
    </>
  )
}
