import { Box, Skeleton, useMediaQuery, useTheme } from '@mui/material'

type Props = {
  cantidad?: number
  animationWave?: boolean
}
export const SkeletonCardDocumentos = ({
  cantidad = 10,
  animationWave = false,
}: Props) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
        pt: 1,
        pb: 1,
      }}
    >
      {Array.from({ length: cantidad }).map((_, index) => (
        <Box
          key={`skeletor-card-doc-${index}`}
          sx={{
            display: 'flex',
            p: 1,
            alignItems: 'center',
            justifyContent: 'center',
            aspectRatio: xs ? {} : '4 / 5',
          }}
        >
          <Skeleton
            variant="rectangular"
            animation={animationWave ? 'wave' : undefined}
            sx={{
              display: 'flex',
              p: 1,
              aspectRatio: xs ? undefined : '4 / 5',
              width: xs ? '250px' : '100%',
              height: xs ? '310px' : '100%',
            }}
          />
        </Box>
      ))}
    </Box>
  )
}
