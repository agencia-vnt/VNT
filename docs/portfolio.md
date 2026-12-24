# Portfolio de VNT

## Alcance editorial

El portfolio presenta trabajos con su propio alcance, evidencia y recorrido.
La portada enlaza a la galería de Proyectos. Luquisound tiene una tarjeta para
la web y otra para las herramientas. La antigua ruta de marca
`/[locale]/proyectos/marcas/luquisound` redirige a
`/[locale]/proyectos/luquisound-herramientas`.

| Trabajo | Slug | Estado registrado |
|---|---|---|
| El Faraón Catering | `el-faraon-catering` | Publicado |
| AKDemia autoescuela | `akdemia-autoescuela` | Publicado |
| ARGEN PEL | `argenpel` | Entregado |
| MAT Pilates | `mat-pilates` | Entregado |
| Luquisound: sitio | `luquisound` | Entregado |
| Luquisound: cotizador | `luquisound-cotizador` | Entregado |
| Luquisound: órdenes de trabajo | `luquisound-ot` | Entregado |
| Luquisound: laboratorio de conocimiento | `luquisound-laboratorio` | Entregado |
| Aleatur | `aleatur` | Publicado, en uso y en evolución |
| Rodrigo Stampone | `rodrigo-stampone` | Entregado y en uso |

Los estados de los casos nuevos y su autoría web fueron confirmados por el
responsable de VNT el 17 de octubre de 2026. Para ARGEN PEL y Luquisound se
solicitó presentar el trabajo como terminado. Esto no acredita una fecha de
entrega ni un despliegue público del sitio de Luquisound o del cotizador.

MAT se limita a la landing de la etapa 1, creada junto con la apertura del
negocio y actualmente en uso. La identidad parte del brandbook de CONTRAST3,
aportado por el estudio; no se presenta como identidad creada por VNT ni como
colaboración directa. La gestión estudiada no llegó a implementarse.

## Contrato común

- `status` describe el estado del trabajo y no se muestra en las tarjetas ni
  en la cabecera del caso; `draft` controla la visibilidad del caso. Un proyecto
  en desarrollo puede tener un caso público.
- `kind` identifica el tipo de trabajo y `scope` enumera entregables concretos.
- ES y EN se completan juntos. Se traducen textos, roles, epígrafes y alt.
- Las herramientas de Luquisound enlazan al agrupador, que lista las publicadas
  en orden de cotizador, órdenes de trabajo y laboratorio. Si no queda ninguna,
  se retira su entrada de la galería y el sitemap y la URL devuelve 404.
- La selección de tarjetas está en `src/lib/luquisound.ts`. El
  [README de contenido](../content/projects/README.md) explica cómo se agregan
  casos y cómo se elige el texto visible entre el MDX y los registros de las fichas.
- Las tecnologías se muestran después del relato para priorizar el alcance.

## Evidencia visual

Las primeras capturas se prepararon el 17 de octubre de 2026. ARGEN PEL, MAT, Aleatur y
Rodrigo usan sus sitios públicos comprobados; Luquisound usa la implementación
local del sitio y el cotizador. Una captura local demuestra la interfaz, no
que exista un despliegue público.

El cotizador se muestra con una propuesta sintética identificada como
demostración, sin clientes ni catálogo privado. Los importes y la referencia
manual de cambio son ilustrativos y no tienen validez comercial. Su PNG se
genera con la función real de exportación.

Los originales documentales permanecen fuera del repositorio. En `public`
entran solamente derivados de las capturas seleccionadas para el portfolio.

La ficha de Luquisound permite recorrer la web pública y ver sus capturas de
escritorio y celular. La ficha individual del Mustang, el panel de El Faraón
y las piezas gráficas de AKDemia se conservan como material editorial
fuera del visor actual. Las capturas de Órdenes de trabajo
muestran un presupuesto y el trabajo realizado en la misma visita. Las del
Asistente de IA muestran una consulta y la revisión de la ficha citada. Ambas
interfaces se capturaron en local con datos ficticios.

## Sitios en vivo

Las fichas con visor usan los destinos de `src/lib/project-previews.ts` y
capturas de `public/vista-vnt/casos/`, compartidos entre ES y EN. Cada destino debe
autorizar a `https://vntagencia.com` en su cabecera `frame-ancestors`.
El enlace `url` del MDX y la portada se conservan como datos editoriales.

En producción, el visor habilita el sitio al conocer su ancho y deja al
navegador diferir la carga del marco si está lejos de la pantalla, tanto en
escritorio como en celular. «Ver captura» permite pasar a la imagen
local si el sitio no se puede recorrer. «Ver sitio en vivo» recupera el visor
y «Abrir sitio real» abre el destino externo. Localhost y los despliegues de
preview muestran capturas. Sin JavaScript las pestañas abren las capturas
locales en otra pestaña del navegador.
Las tres herramientas internas usan las capturas locales de
`src/components/vnt-proposal/project-case-demos.ts` en ambos idiomas.

### VNT dentro de VALMA

El inicio, Agencia, Contacto y los Proyectos (ES/EN) pueden mostrarse
únicamente dentro de `https://valmagraphic.com`. Contacto muestra un
formulario de solo lectura, y para enviar una consulta enlaza al sitio de VNT. Las fichas incrustadas
muestran capturas y enlaces externos para no anidar visores de clientes.
Argen Pel se recorre dentro de su propio visor; el formulario se muestra
sin edición cuando el sitio está embebido. En VNT, el sitio público de Luquisound se
recorre con su propio menú, incluido el contacto original. Dentro de VALMA se
mantiene la captura de Luquisound: el sitio externo solo autoriza a VNT como origen.

## Refinamiento posterior

- Mejorar portadas y selección de imágenes con cada revisión individual.
- Precisar responsabilidades personales y fechas cuando se quieran publicar.
- Incorporar testimonios únicamente aprobados y resultados con fuente/período.
- Profundizar Aleatur conforme evolucione la experiencia publicada.
- Volver a comprobar enlaces y capturas cuando cambie cada proyecto.

Lint, tipos, pruebas de contenido y build son las comprobaciones técnicas del
sitio. La publicación se acepta comprobando el commit desplegado y las rutas
ES/EN en el dominio canónico.
