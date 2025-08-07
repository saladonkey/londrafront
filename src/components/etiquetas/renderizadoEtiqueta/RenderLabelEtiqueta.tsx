import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { Box, keyframes, Typography } from '@mui/material'
import { useRef, useState } from 'react'
const scrollText = keyframes`
  0% {
    transform: translateX(0%);
  }
  100% {
    transform: translateX(-100%);
  }
`

export const RenderLabelEtiqueta = ({
  label,
  nowrap,
  onClick,
}: {
  label: string
  nowrap: 'tooltip' | 'scroller'
  onClick: () => void
}) => {
  const [isTruncated, setIsTruncated] = useState(false)
  const textRef = useRef<HTMLDivElement | null>(null)
  const checkIfTruncated = () => {
    if (textRef.current) {
      const element = textRef.current
      const isTextTruncated = element.scrollWidth > element.clientWidth
      setIsTruncated(isTextTruncated)
    }
  }
  return (
    <Box
      onMouseEnter={() => {
        checkIfTruncated()
      }}
      onClick={onClick}
      sx={{
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        flex: 1,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        '&:hover': {
          '& .scrollable-text': {
            textOverflow: isTruncated ? 'clip' : 'ellipsis',
            overflow: 'visible',
          },
          '& .scrollable-box':
            nowrap === 'scroller'
              ? {
                  animation: isTruncated
                    ? `${scrollText} 3s linear infinite`
                    : 'none',
                  animationDelay: '0.3s',
                }
              : {},
        },
      }}
    >
      <Box
        className="scrollable-box"
        sx={{
          whiteSpace: 'nowrap',
          transition: 'animation 0s',
          minWidth: '100%',
        }}
      >
        <TooltipCustom
          mostrarTooltip={nowrap === 'tooltip' && isTruncated}
          title={label}
        >
          <Typography
            ref={textRef}
            className="scrollable-text etiqueta-label"
            color={'inherit'}
            sx={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              py: 0.5,
            }}
          >
            {label}
          </Typography>
        </TooltipCustom>
      </Box>
    </Box>
  )
}
