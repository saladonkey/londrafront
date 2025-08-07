import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { imprimir } from '@/utils/imprimir'
import { obtenerRutaPrincipal } from './utils'

export const middleware = (req: NextRequest) => {
  const token = req.cookies.get('token')
  imprimir(`token middleware 🔐️: ${token?.value}`, req.nextUrl.pathname)

  // NOTA.- el / al final de las rutas es muy importante, indica que son rutas con valores dinámicos (Ej.: /admin/doc/:id)
  const rutasProtegidasConToken = [
    '/admin/aprobacion-ciudadania',
    '/admin/recepcionar',
    '/admin/adjuntos/',
    '/admin/documentos/', // TODO: llevar esto a otra página
  ]

  const rutasPermitidas = () => {
    const rutasAcceso = req.cookies.get('rutasAcceso')
    let rutasPermitidas: string[] = []
    if (rutasAcceso) {
      try {
        rutasPermitidas = JSON.parse(rutasAcceso.value)
      } catch (err) {}
    }
    return rutasPermitidas
  }

  try {
    if (req.nextUrl.pathname == '/') {
      if (token?.value) {
        const url = req.nextUrl.clone()
        url.pathname = obtenerRutaPrincipal(req)
        return NextResponse.redirect(url)
      } else {
        const url = req.nextUrl.clone()
        url.pathname = '/inicio'
        return NextResponse.redirect(url)
      }
    }

    if (req.nextUrl.pathname == '/iniciar') {
      const entidadConfigurada = req.cookies.get('configurado')
      if (!entidadConfigurada) {
        return NextResponse.next()
      } else {
        const url = req.nextUrl.clone()
        url.pathname = '/inicio'
        return NextResponse.redirect(url)
      }
    }

    if (req.nextUrl.pathname == '/inicio') {
      if (token?.value) {
        const url = req.nextUrl.clone()
        url.pathname = obtenerRutaPrincipal(req)
        return NextResponse.redirect(url)
      } else {
        return NextResponse.next()
      }
    }

    for (const ruta of rutasProtegidasConToken) {
      if (req.nextUrl.pathname.startsWith(ruta)) {
        if (token?.value) {
          return NextResponse.next()
        } else {
          const url = req.nextUrl.clone()
          url.pathname = '/inicio'
          return NextResponse.redirect(url)
        }
      }
    }

    if (req.nextUrl.pathname.startsWith('/admin')) {
      if (token?.value) {
        const todasRutas = rutasPermitidas()
        if (
          todasRutas.length === 0 ||
          todasRutas.some((ruta) => req.nextUrl.pathname.startsWith(ruta))
        ) {
          return NextResponse.next()
        } else {
          imprimir(
            '\n\n//////// MIDDLEWARE ////////',
            `\n\n ${req.nextUrl.pathname} => ACCESO DENEGADO`,
            '\n\n rutas válidas = ',
            todasRutas,
            '\n\n'
          )
          const url = req.nextUrl.clone()
          url.pathname = '/forbidden'
          return NextResponse.redirect(url)
        }
      } else {
        const url = req.nextUrl.clone()
        url.pathname = '/inicio'
        return NextResponse.redirect(url)
      }
    }

    return NextResponse.next()
  } catch (e) {
    imprimir(`Error verificando token en middleware`, e)
    const url = req.nextUrl.clone()
    url.pathname = '/inicio'
    return NextResponse.redirect(url)
  }
}

// Supports both a single string value or an array of matchers.
export const config = {
  matcher: ['/', '/iniciar', '/inicio', '/admin/:path*', '/forbidden'],
}
