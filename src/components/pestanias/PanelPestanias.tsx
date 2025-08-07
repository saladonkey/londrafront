import { Box, useTheme } from '@mui/material'
import { DatosPestania, PestaniaItem } from './PestaniaItem'

type Props = {
  pestanias: DatosPestania[]
}

export function PanelPestanias(props: Props) {
  const { pestanias } = props
  const theme = useTheme()

  return (
    <Box display={'flex'} alignItems={'center'} height={'100%'}>
      {pestanias.map((item) => {
        return (
          <Box
            key={item.name}
            height={'100%'}
            sx={{
              cursor: 'pointer',
              backgroundColor: item.seleccionado
                ? theme.palette.background.default
                : undefined,
            }}
          >
            <PestaniaItem item={item} />
          </Box>
        )
      })}
    </Box>
  )
}
