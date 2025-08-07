# LONDRA - Sistema de Correspondencia

## 🖼️ Frontend

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-18.3-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![MUI](https://img.shields.io/badge/MUI-5-blue?style=flat-square&logo=mui)

LONDRA es una plataforma digital integral desarrollada por la Agencia de Gobierno Electrónico y Tecnologías de Información y Comunicación (AGETIC), que moderniza y optimiza la gestión de la correspondencia gubernamental en Bolivia. Este sistema permite a ciudadanos e instituciones públicas enviar, recibir y gestionar documentos y hojas de ruta de forma completamente digital, eliminando las barreras geográficas y los retrasos propios de los procesos burocráticos tradicionales.

## 🚀 Tecnologías empleadas

- [NextJS](https://nextjs.org), framework sobre ReactJS.
- [ReactJS](https://es.reactjs.org) como librería para desarrollo frontend.
- [MUI (Material UI)](https://mui.com), librería de componentes UI para ReactJS.
- [React Hook Forms](https://react-hook-form.com), librería con Hooks para la gestión de formularios
- [Axios](https://axios-http.com), para el manejo de peticiones HTTP.
- [ESLint](https://eslint.org), para examinar el código en busca de problemas.

## 🛠️ Utilidades

El proyecto cuenta con utilidades que podrían que pueden aplicarse de según el caso:

| Utilidad           | Descripción                                                                                                                             | Ejemplo                                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Cookies            | Utilidad wrapper que ayuda a leer/guardar cookies                                                                                       | `guardarCookie('token','mi-token' )` guarda el valor de la cookie                                                             |
| Fechas             | Utilidad wrapper de `dayjs` que puede validar y parsear fechas                                                                          | `formatoFecha('1994-07-05', '05/07/1994')`, retorna el valor de la fecha en nuevo formato                                     |
| Imprimir           | Utilidad wrapper de `console.log` que sirve para mostrar mensajes en consola con el nombre de la función que lo invoca segun el entorno | `imprimir('hola mundo')`, imprime `🖨 funcionSaludo -> hola mundo`                                                            |
| InterpreteMensajes | Utilidad que ayuda a extraer mensajes de respuesta, pueden ser `Exception`, `strings`, objetos que contengan `message` o `mensaje`      | `interpretarMensaje({mensaje: 'hola mundo'})` retorna `Hola Mundo`                                                            |
| Alerta             | Hook que muestra alertas de confirmación, error, advertencía o información                                                              | `Alerta({mensaje: 'Hola mundo', variant: 'success'})` mostrará una Alerta en color verde                                      |
| Token              | Utilidad que valida la caducidad de un token                                                                                            | `verificarToken('mi-token')` el token devolverá `true` o `false` si caduco o no                                               |
| AlertDialog        | Utilidad que muestra una alerta con acciones según el caso                                                                              | `<AlertDialog isOpen={mostrarAlerta} titulo={'Alerta'}, texto={'Hola mundo'}><Button onClick={'cerrarAlerta'}></AlertDialog>` |
| Servicios          | Utilidad wrapper de `Axios` con funciones para hacer peticiones HTTP                                                                    | `await Servicios.get({url: 'localhost:3000', })`                                                                              |

## 📦 Instalación

Para instalar la aplicación se recomienda revisar el siguiente documento:

> [INSTALL.md](INSTALL.md)

### Ejecutar en modo desarrollo

```
npm run dev
```

### Compilar para producción

```
npm run build
```

### Ejecutar test (e2e)

Los test e2e están escritos en [Playwright](https://playwright.dev)

```
npm run test:e2e
```

Para ver la ejecución de los test, modificar el
archivo [test/e2e/playwright/env.sample](test/e2e/playwright/config/.env.sample) y definir
variables `headless : false` y `slowMo : 400`

Para ejecutar un solo test

```
npx playwright test test/e2e/playwright/usuarios.spec.ts
```

## 📋 Changelog

1. Generar tag de la versión

   > Cambiar el número de versión en archivo `package.json`

2. Generar tag y archivo CHANGELOG

   ```bash
   # Versión mínima, cambia de 1.1.1 a 1.1.2
   npm run release -- --release-as patch
   ```

   ```bash
   # cambio de versión, cambia de 1.1.1 a 1.2.0
   npm run release
   ```

3. Guardar los tags generados

   ```bash
   git push --follow-tags origin master
   ```
