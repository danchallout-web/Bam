# BAM Inventario — Guía de despliegue (gratis)

Esta es la aplicación web de administración de inventario. La base de datos ya
está montada y funcionando en Supabase; esta guía es solo para poner la web en
línea con Netlify, gratis.

## Lo que ya está listo (no tienes que hacer nada)

- Base de datos en Supabase, proyecto **bam-inventory**, con todas las tablas.
- Seguridad por PIN. **PIN inicial: `1234`** — cámbialo al entrar (sección Ajustes).
- El motor que descuenta ingredientes por receta cuando entra una venta.

## Lo que vas a hacer tú (una vez)

Para publicar la web, Netlify necesita leer el código desde un repositorio de
GitHub. Son 3 pasos: subir el código a GitHub, conectarlo a Netlify, y pegar 2
variables. Unos 10-15 minutos la primera vez.

### Paso 1 — Subir el código a GitHub

**Opción fácil (sin instalar nada):**

1. Entra a https://github.com y crea una cuenta si no tienes.
2. Pulsa el botón **+** (arriba a la derecha) → **New repository**.
3. Nombre: `bam-inventario`. Déjalo en **Private**. Pulsa **Create repository**.
4. En la página que aparece, pulsa el enlace **uploading an existing file**
   (o ve a **Add file → Upload files**).
5. Arrastra **todo el contenido** de la carpeta `bam-web` (que te entregué) a la
   ventana. Importante: sube el contenido de dentro de la carpeta, no la carpeta
   comprimida. Descomprime primero el .zip.
6. Abajo, pulsa **Commit changes**.

> No subas los archivos `.env.local` ni la carpeta `node_modules` si aparecen.
> El `.gitignore` ya los excluye, pero por si acaso.

### Paso 2 — Conectar Netlify a ese repositorio

1. Entra a https://app.netlify.com (ya tienes cuenta).
2. Pulsa **Add new site → Import an existing project**.
3. Elige **GitHub** y autoriza si te lo pide.
4. Busca y selecciona tu repositorio `bam-inventario`.
5. Netlify detecta que es Next.js solo. **No cambies** los ajustes de build que
   propone (vienen del archivo `netlify.toml`). No pulses "Deploy" todavía —
   primero el Paso 3.

### Paso 3 — Pegar las 2 variables de entorno

Antes de desplegar, en la misma pantalla busca **Environment variables**
(o "Add environment variables"). Añade estas dos, exactamente:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://yailgbjprkygrqiltoyv.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_oPnPHWXxEh_lSMMsNCSOpw_ORTldKjm` |

Estas dos claves son **públicas por diseño** (van en el navegador). Tu inventario
está protegido por el PIN y por las reglas de seguridad de la base, no por
ocultar estas claves.

Ahora sí, pulsa **Deploy**. En 1-2 minutos tu web estará en línea con una
dirección tipo `https://algo-random.netlify.app`. Puedes cambiarle el nombre
en **Site configuration → Change site name**.

## Primer uso

1. Abre la dirección que te dio Netlify.
2. Entra con el PIN **1234**.
3. Ve a **Ajustes** y cámbialo de inmediato.
4. Crea tus **ingredientes** (con su unidad base: g, ml o unidad).
5. Crea tus **productos** y, tocando cada uno, define su **receta**.
6. Carga stock inicial en **Movimientos** o **Compras**.

Cuando conectemos Ola Click, las ventas empezarán a descontar stock solas.

## Actualizar la web más adelante

Cada vez que cambies algo en el repositorio de GitHub (por ejemplo, subiendo un
archivo nuevo que yo te prepare), Netlify **re-despliega solo**. No hay que hacer
nada más.

## Pendiente (siguiente fase)

- **Conexión con Ola Click**: importar el menú automáticamente y recibir las
  ventas por webhook. Requiere la documentación de la API de partner de Ola Click.
- **Bot de Telegram** gratis: se puede añadir cuando quieras, reescrito para
  funcionar sin servidor permanente.
