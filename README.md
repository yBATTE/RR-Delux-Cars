# RR LuxCars

Web React con inventario público de LB Business y servidor Node propio. Las páginas, estilos y reglas de SEO se mantienen en src, seo y scripts. El navegador carga el catálogo desde /api/stock. El servidor consulta a LB Business, por lo que el origen nuevo no depende de la configuración CORS del backend.

## Desarrollo local

Con Node.js 22 o posterior:

```powershell
npm.cmd ci
npm.cmd run dev
```

El servidor informa la URL en la terminal. Usa 8080 por defecto. En desarrollo, .env.local permite usar un RR_STOCK_URL alternativo.

## GitHub

Subí los archivos fuente, package-lock.json y .env.example. .gitignore excluye las dependencias, dist, logs y archivos .env reales. Si incorporás esta entrega a un repositorio existente, conservá su carpeta .git y quitá las configuraciones y adaptadores de despliegue anteriores y el antiguo src/site.css. Revisá git status y git diff --cached --stat antes del commit. Este proyecto usa scripts/site.mjs.

## VPS Linux con Nginx

Cloná el repo en un directorio propio para RR LuxCars. Ejecutá desde la raíz:

```bash
npm ci --include=dev
npm run build
npm start
```

Usá Node.js 22 o posterior. Para dejarlo administrado con PM2, ejecutá en lugar de npm start:

```bash
pm2 start npm --name rr-luxcars -- start
pm2 save
```

Creá un .env local en la VPS, por ejemplo con PORT=4328 si está libre. El servidor escucha en 127.0.0.1 y en producción falla si el puerto está ocupado. Usá el mismo puerto en el proxy. Mientras Donweb termina el registro, podés compilar y comprobar el proceso desde la VPS con curl http://127.0.0.1:4328/ y curl http://127.0.0.1:4328/api/stock.

Una vez activo el dominio, apuntá el DNS a la VPS. En el sitio de Nginx para rrluxcars.com.ar, configurá el proxy dentro del bloque server que va a atender el dominio, ajustando el puerto:

```nginx
location / {
    proxy_pass http://127.0.0.1:4328;
    proxy_set_header Host $host;
}
```

Delegá HTTPS al proxy y revisá la configuración con nginx -t antes de recargar Nginx. El proxy debe enviar todas las rutas al servidor Node porque las fichas y el sitemap se generan dinámicamente.

## Activar indexación

Cuando el dominio funcione por HTTPS, agregá SITE_URL=https://rrluxcars.com.ar al .env y reiniciá el proceso. Mientras SITE_URL esté sin definir, las páginas se sirven con noindex y robots.txt omite el anuncio del sitemap. Luego comprobá /robots.txt, /sitemap.xml, el catálogo y una ficha real en el dominio público. Enviá el sitemap desde Search Console cuando verifiques la propiedad del dominio.
