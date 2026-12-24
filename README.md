# VNT — sitio del estudio

Landing y portfolio de VNT con identidad visual, producción audiovisual,
sitios web y sistemas a medida. Los sitios de clientes usan enlaces estables de VNT.
El contrato vive en `docs/signature.md` y su registro e informes son privados.

## Stack

| Pieza | Qué usamos | Por qué |
|---|---|---|
| Framework | Next.js 16 (App Router) | Páginas estáticas, contacto y rutas de firma en servidor; Vercel |
| Lenguaje | TypeScript en modo estricto | |
| Estilos | Tailwind CSS v4 | Los tokens de marca viven en `src/app/globals.css` |
| Contenido | MDX y registros de casos en TypeScript | Casos y recursos versionados junto al sitio |
| Animación | CSS y componentes de `vnt-proposal` | Respetan `prefers-reduced-motion` |
| Formulario | Server Action + Resend | Con JavaScript en Contacto y sin JavaScript en la ruta auxiliar |
| Lint y formato | Biome | Una herramienta en vez de ESLint + Prettier |
| Paquetes | pnpm | |

## Arrancar

Usar Node 24 y pnpm como en CI.

```bash
pnpm install
```

```bash
pnpm dev
```

El sitio queda en <http://localhost:3000>, que redirige a `/es`.

Para probar el formulario de contacto hay que copiar `.env.example` a
`.env.local` y poner una `RESEND_API_KEY`. Sin ella el formulario devuelve un
error y no envía. Los mensajes no se escriben en los logs del servidor.
El destinatario es el mismo correo público de `src/site.config.ts`:
`vntclub@gmail.com`. `CONTACT_FROM_EMAIL` debe valer `web@vntagencia.com`, el
remitente previsto en `src/site.config.ts`. El dominio se verifica en Resend y
el correo del visitante se usa como `Reply-To`. Los pasos de producción están
en [Configurar el envío de consultas](#configurar-el-envío-de-consultas).

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción (valida el frontmatter de todos los `.mdx`) |
| `pnpm start` | Sirve el build de producción |
| `pnpm lint` | Formato + lint (Biome) |
| `pnpm lint:fix` | Igual, pero arreglando lo que se puede |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Contacto, navegación, firmas, visores, metadatos, portfolio y video con Node 24 |

## Cómo está organizado

```
content/projects/          Los casos del portfolio, en MDX. Ver el README de ahí.
public/brand/               Logos y recursos gráficos oficiales para runtime.
public/projects/<slug>/    Las imágenes de cada caso.
src/
  site.config.ts           Nombre, dominio, mail, redes, equipo. Empezá por acá.
  app/
    fonts/                  Host Grotesk, autohospedada con next/font/local.
    globals.css            Tokens de marca: colores, tipografías, espaciados.
    [locale]/(agency)/     Inicio, Proyectos, Audiovisual, Agencia y Contacto.
    robots.ts sitemap.ts   Se generan solos a partir del contenido.
  components/
    ui/                    Piezas base (Container, Button, Section, Reveal).
    layout/                Cabecera y pie de la página 404.
    vnt-proposal/          Navegación, estilos, galería, fichas, videos y formulario.
    mdx.tsx                Estilos y componentes disponibles dentro de un .mdx.
  i18n/                    Idiomas y textos de interfaz.
  lib/projects.ts          Acceso de servidor al portfolio y caché por render.
  lib/project-content.ts   Lectura, esquema y validación de los .mdx.
```

## Dónde tocar cada cosa

- **Nombre, mail, redes, integrantes** → `src/site.config.ts`
- **Apariencia** → `src/app/globals.css`, `src/components/vnt-proposal/proposal.css` y los estilos de Audiovisual
- **Textos** → `src/i18n/dictionaries/{es,en}.json`, páginas en `(agency)` y registros de casos en `vnt-proposal`
- **Servicios de Contacto** → `src/lib/proposal-contact.ts` contiene las opciones aceptadas en ambos idiomas
- **Proyectos del portfolio** → `content/projects/`, ver el
  [README de contenido](content/projects/README.md)
- **Crédito para sitios de clientes** → `docs/signature.md`

## Idiomas

El sitio sirve `/es` y `/en`; `/` redirige a `/es`. Los segmentos de URL quedan
en español en ambos idiomas (`/en/proyectos`) para que los links no se rompan.

`es.json` es la fuente de verdad: si se agrega una clave ahí y falta en
`en.json`, el `typecheck` falla. Los casos publicados tienen `es.mdx` y
`en.mdx`. El fallback a español sigue disponible para borradores y futuras
incorporaciones, pero un caso nuevo se considera completo cuando tiene ambos.
Las capturas de las interfaces de clientes se comparten entre idiomas;
los textos alternativos y epígrafes se traducen.

Para agregar un idioma: sumarlo a `locales` en `src/i18n/config.ts`, crear el
JSON del diccionario y listo.

La raíz redirige a `/es` desde `next.config.ts`. La página 404 global se
renderiza por pedido para que el HTML inicial de las URL bajo `/en/` esté en
inglés incluso sin JavaScript. Las páginas publicadas se generan en el build.

## Audiovisual

Los MP4 y JPG públicos están en `public/audiovisual-media/`. Para sustituir
un video, conservar el original en la biblioteca de VNT y verificar la copia.
La versión web usa H.264, formato de píxel yuv420p y el índice al inicio del
archivo para reproducción progresiva. Comparar encuadre, cuadros por segundo,
duración y color con el original antes de publicar.

Con movimiento reducido o ahorro de datos la vista usa pósteres. La portada
y las categorías también deben quedar navegables cuando los scripts fallan.
Comprobar ambos idiomas, las dos orientaciones y el cambio de categoría.

## Créditos en sitios de clientes

El procedimiento interno y los snippets viven en
[`docs/signature.md`](docs/signature.md). No existe una pantalla pública para
esta herramienta. La configuración del servicio está en
[`docs/signature-service.md`](docs/signature-service.md). El registro operativo,
la verificación diaria y los informes se mantienen en un repositorio privado;
no alimentan automáticamente el portfolio público.

## Deploy

- Repo: <https://github.com/agencia-vnt/VNT>
- Producción: <https://vntagencia.com> — proyecto `vnt` en la cuenta de Vercel
  de la agencia. El dominio canónico es **sin www**.

Vercel detecta Next.js solo, así que no hay build configurado a mano. Cada push
a `main` publica, y cada pull request genera un preview con su propia URL — la
mejor forma de mostrarle avances a un cliente.

Configuración y aceptación de producción:

- La URL pública, los canonical y el sitemap usan `https://vntagencia.com`.
  Mantener `NEXT_PUBLIC_SITE_URL` explícita en Vercel; se lee durante el build.
- `www` redirige al dominio sin `www`. La raíz redirige a `/es`.
- Web Analytics está integrado. La carga del script no prueba que los eventos
  aparezcan en el panel; comprobar recepción en el proyecto y período correctos.
- Para habilitar el correo y comprobar su recepción en Gmail, seguir los pasos
  de [configuración del formulario](#configurar-el-envío-de-consultas).

## Configurar el envío de consultas

Las consultas se envían desde `web@vntagencia.com` hacia `vntclub@gmail.com`.
El destinatario sale de `siteConfig.email` y el visitante queda en `Reply-To`.

### Resend y DNS

1. Entrar a la cuenta de Resend de VNT y abrir **Domains**. Agregar
   `vntagencia.com` o abrirlo si ya existe. Habilitar el envío del dominio.
2. Abrir la configuración DNS de `vntagencia.com` en Vercel. Copiar los
   registros que muestra Resend para ese dominio. Con la configuración
   estándar, los nombres relativos son los de esta tabla. Los valores y la
   prioridad del MX deben salir de la pantalla de Resend.

   | Tipo | Nombre en Vercel | Función |
   |---|---|---|
   | TXT | `resend._domainkey` | Clave pública DKIM |
   | MX | `send` | Return-Path de envío |
   | TXT | `send` | SPF del Return-Path |

3. Guardar los registros y volver a Resend. Pulsar **Verify DNS Records** y
   esperar a que el dominio figure como **Verified** y el envío esté habilitado.
   Si sigue pendiente, revisar nombres, tipos, valores y propagación DNS.

El formulario recibe las consultas en Gmail. Su configuración utiliza los
registros de envío de Resend. Los MX del dominio raíz y la configuración de
correo entrante deben conservar su función actual. Si Resend muestra un
Return-Path personalizado, usar los nombres que indique su panel.
La guía oficial muestra cómo cargar los nombres relativos en Vercel.
[DNS de Resend en Vercel](https://resend.com/docs/guides/dns/vercel)

4. En **API Keys**, crear una clave para VNT con permiso **Sending access** y
   restringida a `vntagencia.com`. Copiarla al crearla y guardarla en un lugar
   privado para cargarla en Vercel. La clave se utiliza exclusivamente en el
   servidor. [Claves de API de Resend](https://resend.com/docs/dashboard/api-keys/introduction)

Una vez verificado el dominio, Resend permite enviar desde `web@vntagencia.com`
sin crear una casilla para esa dirección.
[Envío desde un dominio verificado](https://resend.com/docs/dashboard/emails/introduction)

### Vercel

1. Abrir el equipo **vnt4**, proyecto **vnt**, y entrar a **Settings →
   Environment Variables**. Seleccionar el entorno **Production**.
2. Cargar o revisar estas variables. Pegar los valores directamente, sin
   comillas externas ni saltos de línea.

   | Variable | Valor |
   |---|---|
   | `RESEND_API_KEY` | Clave privada de envío creada en Resend |
   | `CONTACT_FROM_EMAIL` | `web@vntagencia.com` |

3. Guardar. Publicar un despliegue de producción que incluya los cambios del
   formulario y estas variables. Los cambios de variables se aplican a los
   nuevos despliegues. Comprobar que el despliegue termine en **Ready** y que
   sirva `vntagencia.com`.
   [Variables de entorno de Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables)

### Comprobar una consulta real

1. Abrir `/es/contacto` en el dominio público. Enviar una consulta identificada
   como prueba, usando en el campo Email una dirección propia que permita
   comprobar la respuesta.
2. Confirmar que el formulario muestre éxito. En **Emails** de Resend, buscar
   la consulta y revisar su estado de entrega.
3. Abrir `vntclub@gmail.com`, revisar Recibidos y Spam, y confirmar que el
   mensaje haya llegado desde `web@vntagencia.com`. Pulsar **Responder** y
   comprobar que el destinatario sea el correo usado en el formulario.
4. Ante un error, copiar la referencia técnica que muestra el formulario y
   buscarla junto a `[contacto]` en los logs de **Production** del proyecto
   `vnt`. Los registros informan la configuración o el estado/código del
   proveedor y omiten claves, correos y contenido de la consulta. Mantener los
   logs y detalles de Resend privados.

El formulario conserva lo escrito ante un fallo. Reintentar la misma consulta
desde el mismo formulario reutiliza su clave para evitar duplicados cuando la
respuesta anterior fue incierta. Resend conserva esas claves durante 24 horas.
La aceptación del proveedor y la recepción en Gmail se comprueban por separado.
[Claves de idempotencia de Resend](https://resend.com/docs/dashboard/emails/idempotency-keys)

Antes de que la interfaz sea interactiva, incluso si falla la descarga de
JavaScript, «Empezar» abre `/[locale]/contacto/formulario` en otra pestaña.
Esa página admite el POST nativo, queda fuera de los visores y del sitemap y
apunta a Contacto como URL canónica. La vista de VALMA es de solo lectura.

Cuando hay una consulta sin enviar, la interfaz pide confirmación al cambiar
de idioma, navegar por el menú o volver en el historial. Para recargar y
cerrar la pestaña se usa el aviso nativo del navegador, sujeto a sus
restricciones. El borrador se conserva en memoria mientras el formulario
sigue abierto. No se copia en el historial ni en el almacenamiento web.

## Medición de consultas

VNT usa Web Analytics de Vercel para visitas y páginas vistas. En el plan
Hobby, `siteConfig.analytics.customEvents` queda en `false` tanto en el
navegador como en el servidor. Los eventos siguientes requieren un plan
compatible y están desactivados.

| Evento | Qué demuestra | Propiedades |
|---|---|---|
| `contact_clicked` | Entrada a Contacto desde otra sección, sin cambios de idioma | `locale`, `source` |
| `email_clicked` | Clic a un enlace de correo, no un mensaje enviado | `locale`, `source` |
| `contact_submitted` | Envío aceptado por Resend, no recepción en la casilla | `locale` |

Las propiedades tienen valores controlados: no se envían nombres, direcciones,
mensajes, texto de enlaces ni URLs aportadas por visitantes. Los errores de
medición no interrumpen la navegación ni cambian el resultado de un envío.
Para no volver a contar un acuse repetido, cada proceso recuerda los últimos
1024 identificadores de Resend. El registro se pierde al reiniciar y no se
comparte entre instancias. El proveedor mantiene la idempotencia del correo.

Los [eventos personalizados de Vercel](https://vercel.com/docs/analytics/custom-events)
requieren Pro o Enterprise. Verificar el plan del equipo antes de dar por
aceptada la medición; este cambio no contrata ni modifica planes.
La medición de firmas usa contadores propios en Postgres y no depende de esos
eventos personalizados: diferencia accesos y llegadas confirmadas a VNT.

El plan de octubre está en [docs/action-plan.md](docs/action-plan.md).
La estructura vigente de las fichas está en [docs/portfolio.md](docs/portfolio.md).
