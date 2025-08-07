'use client'
import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useState,
} from 'react'

interface UIContextType {
  sideMenuOpen: boolean
  closeSideMenu: () => void
  openSideMenu: () => void
  sideMenuOpenTema: boolean
  closeSideMenuTema: () => void
  openSideMenuTema: () => void
}

const UIContext = createContext<UIContextType>({} as UIContextType)
const useSidebar = () => useContext(UIContext)

const SideBarProvider: FC<PropsWithChildren<any>> = ({ children }) => {
  const [sideMenuOpen, setSideMenuOpen] = useState<boolean>(true)
  const [sideMenuOpenTema, setSideMenuOpenTema] = useState<boolean>(false)

  const openSideMenu = () => {
    setSideMenuOpen(true)
  }

  const closeSideMenu = () => {
    setSideMenuOpen(false)
  }
  const openSideMenuTema = () => {
    setSideMenuOpenTema(true)
  }

  const closeSideMenuTema = () => {
    setSideMenuOpenTema(false)
  }

  return (
    <UIContext.Provider
      value={{
        sideMenuOpen,
        sideMenuOpenTema,

        // Methods
        closeSideMenu,
        openSideMenu,
        closeSideMenuTema,
        openSideMenuTema,
      }}
    >
      {children}
    </UIContext.Provider>
  )
}

export { useSidebar, SideBarProvider }
