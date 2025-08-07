# Manual de actualización

## Prerequisitos

Tener instalado la última versión del proyecto backend debe estar activo y funcionando correctamente.

## Actualización

Obtener los últimos cambios del repositorio

```
cd correspondencia-frontend
git pull origin __RAMA_DESLPIEGUE__
```

Revisar y actualizar las nuevas variables de entorno comparando `.env.sample` vs `.env`

Posteriormente ejecutar las siguientes instrucciones

```
rm -rf node_modules
rm -rf .next
npm i
npm run build
pm2 restart __NOMBRE_ID_PROCESO__
pm2 save
```
