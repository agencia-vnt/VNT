# Notas para agentes

Contexto del proyecto: ver [README.md](README.md). Esto son sólo las
convenciones que no se deducen leyendo el código.

## Reglas

- **pnpm**, no npm ni yarn. El lockfile es `pnpm-lock.yaml`.
- **Biome**, no ESLint ni Prettier. Antes de terminar: `pnpm lint` y
  `pnpm typecheck` tienen que pasar limpios.
- **Nada de hardcodear colores, tipografías ni espaciados.** Todo sale de los
  tokens del bloque `@theme` en `src/app/globals.css`.
- **Nada de texto suelto en los componentes.** Todo string visible sale de
  `src/i18n/dictionaries/*.json`. Si se agrega una clave a `es.json`, hay que
  agregarla también a `en.json` o el typecheck falla.
- **Nada de datos del estudio hardcodeados** (mail, redes, nombres): salen de
  `src/site.config.ts`.
- Los comentarios van en español, como el resto del repo.

## Server / client

Las páginas y sus metadatos se resuelven en el servidor. La navegación,
la galería, los visores, el reproductor y Contacto tienen componentes
interactivos en `src/components/vnt-proposal/`. Antes de agregar otro
componente cliente, verificar que haga falta estado o eventos del navegador.

`src/lib/projects.ts` y `src/i18n/dictionaries.ts` importan `server-only`: no
se pueden usar desde un componente cliente.

## Animación

La portada y las transiciones a Proyectos usan `proposal.css`,
`projects-link.tsx` y `brand-flight.ts`. Los cambios de pantalla se coordinan
en `screen-transition.tsx`. Audiovisual tiene estilos de ruta y componentes
`audiovisual-*`. Verificar las entradas con movimiento reducido y la
disponibilidad de contenido si falla la descarga del código cliente.

## Contenido

Los proyectos son MDX validados con zod en build. El esquema está en
`src/lib/project-content.ts` y la documentación para quien escribe en
`content/projects/README.md`. Si se cambia el esquema, actualizar los dos.

`draft: true` esconde un proyecto en producción, tanto de los listados como de
su URL directa. Al tocar el filtrado, mantener las dos cosas.

En las fichas con visor y relato propio, `project-case-copy.ts` define el
texto visible. Revisar [Portfolio](docs/portfolio.md) antes de editar el cuerpo MDX.
