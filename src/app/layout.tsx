import React, { ReactNode, Suspense } from 'react'
import ThemeRegistry from '@/themes/ThemeRegistry'
import { FullScreenLoadingProvider } from '@/context/FullScreenLoadingProvider'
import AlertProvider from '@/context/AlertProvider'
import DebugBanner from '@/components/utils/DebugBanner'
import { AuthProvider } from '@/context/AuthProvider'
import { EtiquetasProvider } from '@/context/EtiquetasProvider'
import 'material-icons/iconfont/outlined.css'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import './global.css'
import { NprogressProvider } from '@/components/nProgressBar/ProgresoLinealPagina'
import MatomoTracker from '@/context/MatomoTracker'
import { CompartirProvider } from '@/context/CompartirProvider'
import { ImagenStorageProvider } from '@/context/ImagenesProvider'
import { siteName } from '@/utils/utilidades'
import { Constantes } from '@/config/Constantes'
import Head from 'next/head'
import { PublicEnvScript } from 'next-runtime-env'

export default function RootLayout({ children }: { children: ReactNode }) {
  const nombreSitio: string = siteName()

  return (
    <html lang="es">
      <head>
        <PublicEnvScript />
      </head>
      <Head>
        <title>{nombreSitio}</title>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        ></meta>
        <meta
          property="description"
          content={`Facilita el envío de documentos y hojas de ruta de manera ágil y sencilla. 
                    Optimiza los procesos de comunicación y atención al ciudadano e instituciones 
                    públicas mediante herramientas de Gobierno Electrónico.`}
        />
        <meta
          name="keywords"
          content="documentos, hojas de ruta, londra, correspondencia, medio ambiente, ciudadanía digital, interoperatividad, gestión de documentos, firma digital, digital, ventanilla digital, gobierno electrónico, bandeja, verificar, seguimiento"
        ></meta>
        <meta property="og:site_name" content={nombreSitio} />
        <meta property="og:type" content="website" />
        <meta
          property="og:image"
          content={`${Constantes.sitePath}/logos/londra_light.png`}
        />
        <meta charSet="utf-8"></meta>
        <link rel="icon" href={`${Constantes.sitePath}/favicon.ico`}></link>
        <link rel="canonical" href={`${Constantes.sitePath}`} />
      </Head>
      <body>
        <MatomoTracker />
        <ThemeRegistry>
          <FullScreenLoadingProvider>
            <AlertProvider>
              <DebugBanner />
              <ImagenStorageProvider>
                <EtiquetasProvider>
                  <CompartirProvider>
                    <NprogressProvider>
                      <AuthProvider>
                        <Suspense
                          fallback={
                            <FullScreenLoading mensaje={'Cargando...'} />
                          }
                        >
                          {children}
                        </Suspense>
                      </AuthProvider>
                    </NprogressProvider>
                  </CompartirProvider>
                </EtiquetasProvider>
              </ImagenStorageProvider>
            </AlertProvider>
          </FullScreenLoadingProvider>
        </ThemeRegistry>
      </body>
    </html>
  )
}
