import { IconButton, IconButtonProps } from '@mui/material'
import { useThemeContext } from '@/themes/ThemeRegistry'
import { Icono } from '@/components/Icono'
import { TooltipCustom } from '../tooltip/TooltipCustom'

interface ThemeSwitcherButtonProps extends IconButtonProps {}

const ThemeSwitcherButton = ({ ...rest }: ThemeSwitcherButtonProps) => {
  const { themeMode, toggleTheme } = useThemeContext()
  return (
    <TooltipCustom
      title={
        themeMode === 'light' ? `Cambiar a modo oscuro` : `Cambiar a modo claro`
      }
    >
      <IconButton {...rest} onClick={toggleTheme}>
        {themeMode === 'light' ? (
          <Icono color={'inherit'}>light_mode</Icono>
        ) : (
          <Icono color={'inherit'}>dark_mode</Icono>
        )}
      </IconButton>
    </TooltipCustom>
  )
}
export default ThemeSwitcherButton
