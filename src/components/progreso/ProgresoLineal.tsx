import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'

interface ProgresoLinealType {
  mostrar?: boolean
}

export default function ProgresoLineal({ mostrar = true }: ProgresoLinealType) {
  return (
    <Box position={'relative'}>
      <Box position={'absolute'} left={0} right={0} height={'4px'}>
        {mostrar && <LinearProgress />}
      </Box>
    </Box>
  )
}
