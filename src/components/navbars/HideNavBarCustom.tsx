import * as React from 'react'
import CssBaseline from '@mui/material/CssBaseline'
import Slide from '@mui/material/Slide'
import { useTheme } from '@mui/material'

interface Props {
  children?: React.ReactElement<any>
  childrenNavbar?: React.ReactElement<any>
  target: React.RefObject<HTMLDivElement>
  disableHide?: boolean // Nueva prop opcional para desactivar el ocultamiento
  childrenSecondary?: React.ReactElement<any>
}

function HideOnScroll({ children, target, disableHide }: Props) {
  const [show, setShow] = React.useState(true)
  const lastScrollTop = React.useRef(0)

  const handleScroll = React.useCallback(() => {
    if (target.current) {
      const scrollTop = target.current.scrollTop

      if (scrollTop > lastScrollTop.current) {
        setShow(false)
      } else {
        setShow(true)
      }
      lastScrollTop.current = scrollTop
    }
  }, [target])

  React.useEffect(() => {
    if (target.current) {
      target.current.addEventListener('scroll', handleScroll)
    }

    return () => {
      if (target.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        target.current.removeEventListener('scroll', handleScroll)
      }
    }
  }, [handleScroll, target])

  return (
    <Slide appear={false} direction="down" in={disableHide || show}>
      {children ?? <div />}
    </Slide>
  )
}

export default function HideNavBarCustom(props: Props) {
  const theme = useTheme()

  return (
    <>
      <CssBaseline />
      <HideOnScroll {...props}>
        <div
          style={{
            position: 'sticky',
            top: 0,
            left: 0,
            right: 0,
            zIndex: theme.zIndex.drawer,
            borderBottom: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.default,
          }}
        >
          {props.childrenNavbar ? props.childrenNavbar : ''}
          {props.childrenSecondary ? props.childrenSecondary : ''}
        </div>
      </HideOnScroll>
    </>
  )
}
