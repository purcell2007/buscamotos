# BuscaMotos Canarias

Landing page y aplicación web pública para buscar motos de segunda mano y ocasión en **Tenerife y toda Canarias** en tiempo real, sin necesidad de iniciar sesión.

## Características principales
- **Búsqueda por radio geográfico real (10 a 400 km)** desde cualquier localidad de Tenerife o del resto de las Islas Canarias, con radar interactivo del archipiélago.
- **Conexión en vivo sin login** a 4 portales de referencia: **Wallapop**, **Milanuncios**, **Motos.net** y **AutoScout24**.
- **Motor anti-duplicados con subrayado de mejor precio**: cuando la misma moto aparece publicada en varios portales, se muestra una sola vez con el **menor precio subrayado**, indicando en qué otros portales se localizó y cuánto ahorras.
- **Filtros completos**: marca, tipo de moto, precio, año, kilómetros, cilindrada, carnet, tipo de vendedor, portales y ordenación.
- **Enlace directo al anuncio real**: al pulsar en cada moto se abre el anuncio original en una nueva pestaña.

## Ejecución en local
```bash
npm install
npm start
```
Abre `http://localhost:3000` en tu navegador.

## Publicación en Internet
La aplicación escucha en `process.env.PORT || 3000` e incluye `Dockerfile`, por lo que puede desplegarse directamente en **Render**, **Railway**, **Fly.io**, **Coolify** o cualquier VPS con Node.js 20+.
