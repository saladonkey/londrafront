'use client'
import { createContext, ReactNode, useContext, useRef, useState } from 'react'
import { obtenerImagenBlobURL } from '@/utils/consultas'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'

export type ImagenStorageType = {
  url: string
  blob: string
}

export const obtenerImagenDefaultUsuario = (genero?: string | null): string => {
  return `${Constantes.sitePath}${genero === 'F' ? '/img/avatar-mujer.png' : genero === 'M' ? '/img/avatar-hombre.png' : ''}`
}

const CANTIDAD_MAXIMA_STORAGE = 10

export type ObtenerImagenType = {
  url?: string | null
  genero?: string | null
}

interface ContextProps {
  obtenerImagenBlob: (value: ObtenerImagenType) => Promise<string>
  existeImagenBlob: (url: string) => boolean
}

const ImagenesContext = createContext<ContextProps>({} as ContextProps)

interface AuthContextType {
  children: ReactNode
}

export const ImagenStorageProvider = ({ children }: AuthContextType) => {
  const [imagenStorage, setImagenStorage] = useState<ImagenStorageType[]>([])
  const pendingRequests = useRef<{ [url: string]: Promise<string> }>({})

  const existeBLob = (url: string): ImagenStorageType | undefined => {
    return imagenStorage.find((imagen) => imagen.url === url)
  }

  const agregarImagen = (nuevaImagen: ImagenStorageType) => {
    if (!existeBLob(nuevaImagen.url)) {
      setImagenStorage((prevImagenStorage) => {
        if (prevImagenStorage.length >= CANTIDAD_MAXIMA_STORAGE) {
          return [...prevImagenStorage.slice(1), nuevaImagen]
        }
        return [...prevImagenStorage, nuevaImagen]
      })
      saveImage(nuevaImagen.blob)
    }
  }

  const obtenerImagenBlob = async (
    value: ObtenerImagenType
  ): Promise<string> => {
    const { url, genero } = value
    const urlDefault = obtenerImagenDefaultUsuario(value.genero)
    if (!url) {
      return urlDefault
    }
    if (pendingRequests.current[url] !== undefined) {
      return await pendingRequests.current[url]
    }

    pendingRequests.current[url] = (async () => {
      try {
        if (url) {
          const existeStorage = existeBLob(url)
          if (existeStorage) {
            getImage(existeStorage.blob)
            return existeStorage.blob
          }
        }

        let blob = ''
        blob = await obtenerImagenBlobURL(url)
        if (!blob && genero) {
          blob = urlDefault
        }
        if (url) {
          agregarImagen({ url, blob })
        }
        return blob
      } finally {
        delete pendingRequests.current[url]
      }
    })()
    return pendingRequests.current[url]
  }

  const existeImagenBlob = (url: string): boolean => {
    const existe = existeBLob(url)
    return existe ? true : false
  }

  const saveImage = (blob: string) => {
    imprimir('💾 ', blob)
  }

  const getImage = (blob: string) => {
    imprimir('🖼️', blob)
  }

  return (
    <ImagenesContext.Provider value={{ obtenerImagenBlob, existeImagenBlob }}>
      {children}
    </ImagenesContext.Provider>
  )
}

export const useImagenStorage = () => useContext(ImagenesContext)
