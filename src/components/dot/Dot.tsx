import { Box, Typography, TypographyProps, useTheme } from '@mui/material'
import { TooltipCustom } from '../tooltip/TooltipCustom'

type Props = {
  label: string
  color?: string
  variant?: 'estado' | 'regional'
  mensajeTooltip?: string
  typographyProps?: TypographyProps
}

export const Dot = ({
  color,
  variant = 'estado',
  label,
  mensajeTooltip,
  typographyProps,
}: Props) => {
  const theme = useTheme()

  if (variant === 'regional') {
    return (
      <>
        <Box display={'flex'} alignItems={'center'}>
          <Box
            sx={{
              marginRight: '5px',
              height: '20px',
              width: '12px',
              color: color,
              display: 'inline-flex',
              flexShrink: 0,
              overflow: 'hidden',
              fontSize: 'inherit',
            }}
          >
            &#x27A4;
          </Box>

          <Box>
            {mensajeTooltip && (
              <TooltipCustom
                title={mensajeTooltip}
                closeDelayDispositivoTactil={3000}
              >
                <Typography {...typographyProps} noWrap>
                  {label}
                </Typography>
              </TooltipCustom>
            )}
            {!mensajeTooltip && (
              <Typography {...typographyProps} noWrap>
                {label}
              </Typography>
            )}
          </Box>
        </Box>
      </>
    )
  }

  return (
    <>
      <Box display={'flex'} alignItems={'center'}>
        <Box
          sx={{
            marginRight: '5px',
            borderRadius: '99px',
            height: '8px',
            width: '8px',
            backgroundColor: color || theme.palette.primary.main,
            display: 'inline-flex',
            flexShrink: 0,
          }}
        />
        <Box>
          {mensajeTooltip && (
            <TooltipCustom
              title={mensajeTooltip}
              closeDelayDispositivoTactil={3000}
            >
              <Typography {...typographyProps} noWrap>
                {label}
              </Typography>
            </TooltipCustom>
          )}
          {!mensajeTooltip && (
            <Typography {...typographyProps} noWrap>
              {label}
            </Typography>
          )}
        </Box>
      </Box>
    </>
  )
}
