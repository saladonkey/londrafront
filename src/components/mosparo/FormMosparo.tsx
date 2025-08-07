import { Mosparo } from '@/config/Constantes'
import { Box } from '@mui/material'
import { FC, useEffect, useRef } from 'react'

interface FormMosparoProps {
  boxProps?: React.ComponentProps<typeof Box>
  onVerifyComplete?: () => void
}

export const FormMosparo: FC<FormMosparoProps> = ({
  boxProps,
  onVerifyComplete,
}) => {
  const mosparoRef = useRef<any>(null)

  const loadMosparoScript = (onLoadCallback: () => void) => {
    const script = document.createElement('script')
    script.src = `${Mosparo.mosparoHost}/build/mosparo-frontend.js`
    script.defer = true
    script.onload = onLoadCallback
    script.onerror = () => {
      return
    }
    document.head.appendChild(script)
    return () => {
      document.head.removeChild(script)
    }
  }

  const observeMosparoVerification = () => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation, index) => {
        if (onVerifyComplete) {
          if (mutations.length === index + 1) onVerifyComplete()
        }
      })
    })

    const mosparoBox = document.getElementById('mosparo-box')
    if (mosparoBox) {
      observer.observe(mosparoBox, { attributes: true, subtree: true })
    }
  }

  useEffect(() => {
    const cleanupScript = loadMosparoScript(() => {
      if ((window as any)['mosparo']) {
        mosparoRef.current = (window as any)['mosparo'](
          'mosparo-box',
          `${Mosparo.mosparoHost}`,
          `${Mosparo.mosparoUuid}`,
          `${Mosparo.mosparoPublicKey}`,
          {
            loadCssResource: true,
          }
        )
        observeMosparoVerification()
      }
    })

    return () => {
      if (
        mosparoRef.current &&
        typeof mosparoRef.current.destroy === 'function'
      ) {
        mosparoRef.current.destroy()
      }
      cleanupScript()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box {...boxProps}>
      <div id="mosparo-box" style={{ display: 'none' }} />
    </Box>
  )
}
