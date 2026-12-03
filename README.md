# RR Delux Cars

Sitio en React y React Router, compilado con esbuild para WebAssembly.

## Desarrollo local

Con Node.js 22 o posterior, ejecutá en la carpeta del proyecto:

```powershell
npm.cmd install
npm.cmd run dev
```

El servidor imprime la URL local y elige el siguiente puerto si el 8081 está ocupado. El build se genera con `npm.cmd run build`. Si ya estabas usando el ZIP anterior, extraé esta versión en una carpeta nueva para instalar únicamente las dependencias actuales.

## Catálogo público

El sitio consulta directamente https://api.lbcodeworks.com.ar/api/public/rr-delux-cars/products. No requiere un archivo .env, claves ni un slug configurable. El logo se toma de los datos de la empresa. Los vehículos publicados como demo se muestran identificados y se excluyen del sitemap. WhatsApp y correo aparecen si LB Business devuelve esos datos públicos.

## Vercel y SEO

Importá esta carpeta en Vercel y usá la configuración de `vercel.json`. Incluye el comando de build, el directorio `dist`, las rutas directas, `/sitemap.xml`, `/robots.txt` y los metadatos Open Graph de cada ficha. El sitemap usa el dominio del despliegue de producción e incluye las rutas públicas y las unidades publicadas. Las fichas de muestra devuelven `noindex`. Si falla la API, el sitemap devuelve 503 para señalar un error temporal.

Subí a GitHub el contenido de esta carpeta, incluida `api/`. En Vercel, importá el repositorio con **Framework Preset: Other** y elegí como raíz la carpeta donde está `package.json`. Usá `npm run build` y `dist` si el panel pide esos valores. La instalación requiere las dependencias de desarrollo para compilar.

`api/seo.js` sirve el sitemap, robots.txt y las fichas con sus metadatos. El catálogo usa el endpoint público de LB Business desde el navegador.

## CORS de LB Business

Una vez que Vercel asigne el dominio de producción, agregá ese origen HTTPS a la lista permitida del backend de LB Business. Si el sitio tiene un dominio propio o un entorno de prueba que usará el catálogo, agregá también sus orígenes exactos. Incluí protocolo y puerto si corresponde, sin ruta ni barra final. Conservá los dominios ya autorizados.

Para verificar el origen después del despliegue, reemplazá el valor de ejemplo y ejecutá en PowerShell:

```powershell
$rrOrigin = 'https://rr-delux-cars.vercel.app'
curl.exe -sS -D - -o NUL -H "Origin: $rrOrigin" "https://api.lbcodeworks.com.ar/api/public/rr-delux-cars/products"
```

Comprobá que el endpoint responda correctamente y que `Access-Control-Allow-Origin` incluya el origen solicitado. Después abrí `/vehiculos`, recargá una ficha individual y revisá `/sitemap.xml` y `/robots.txt` en el dominio publicado.

