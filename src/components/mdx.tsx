import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import type { ComponentProps } from "react";
import { hostGroteskItalic } from "@/app/fonts";
import { cn } from "@/lib/utils";

/**
 * Imagen optimizada para usar dentro de un .mdx.
 * Requiere width/height porque next/image no puede inferirlos desde markdown.
 *
 *   <Figure src="/projects/slug/home.jpg" width={1600} height={1000}
 *           alt="Home del sitio" caption="La home, en desktop" />
 */
export function Figure({
  src,
  alt,
  width,
  height,
  caption,
  narrow = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** Evita ampliar una captura de teléfono al ancho de la columna de lectura. */
  narrow?: boolean;
}) {
  return (
    <figure
      className={cn("my-10 -mx-6 md:mx-0", narrow && "mx-auto max-w-sm md:mx-auto")}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={
          narrow ? "(min-width: 384px) 384px, 100vw" : "(min-width: 768px) 720px, 100vw"
        }
        className="w-full rounded-none md:rounded-lg"
      />
      {caption ? (
        <figcaption className="mt-3 px-6 text-xs text-muted md:px-0">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Dos imágenes lado a lado, para antes/después o detalles. */
export function Grid({ children }: { children: React.ReactNode }) {
  return <div className="my-10 grid gap-4 md:grid-cols-2">{children}</div>;
}

/** Relato y evidencia del mismo trabajo, juntos en escritorio y apilados en móvil. */
export function CaseStory({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "grid items-start gap-10 md:grid-cols-2 md:gap-12 [&>div]:min-w-0",
        "[&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-h3 [&_h2:first-child]:mt-0 [&_p]:my-0",
        "[&_figure]:mx-0 [&_figure]:my-0 [&_figure_img]:rounded-lg [&_figcaption]:px-0",
        "[&_aside]:grid [&_aside]:gap-4 [&_aside]:rounded-2xl [&_aside]:bg-ink-elev [&_aside]:p-6 md:[&_aside]:p-8",
        "[&_aside_h2]:my-0 [&_aside>p:first-child]:text-label [&_aside>p:first-child]:uppercase [&_aside>p:first-child]:text-lima",
        "[&_dl]:grid [&_dl]:gap-4 [&_dl>div]:border-t [&_dl>div]:border-line [&_dl>div]:pt-3",
        "[&_dt]:text-sm [&_dt]:text-muted [&_dd]:mt-1 [&_dd]:text-body-s",
        "[&_blockquote]:border-l-2 [&_blockquote]:border-lima [&_blockquote]:pl-4 [&_blockquote]:text-lg",
      )}
    >
      {children}
    </div>
  );
}

/** Una cita destacada del cliente. Vale oro en un caso de estudio. */
export function Quote({
  children,
  author,
}: {
  children: React.ReactNode;
  author?: string;
}) {
  // Los estilos van en el <blockquote> y se proyectan sobre el <p> que MDX
  // genera solo. Envolver `children` en un <p> propio anidaría dos párrafos:
  // HTML inválido y error de hidratación.
  return (
    <blockquote className="my-10 border-l-2 border-violeta pl-6 [&>p]:my-0 [&>p]:[&>p]:text-xl [&>p]:leading-snug [&>p]:tracking-tight [&>p]:text-blanco">
      {children}
      {author ? (
        <cite className="mt-3 block text-sm not-italic text-muted">{author}</cite>
      ) : null}
    </blockquote>
  );
}

/**
 * Estilos del contenido MDX. Al estar acá y no en clases de Tailwind sueltas
 * dentro de cada .mdx, quien escribe contenido no necesita saber de estilos.
 */
export const mdxComponents: MDXComponents = {
  h2: ({ className, ...props }: ComponentProps<"h2">) => (
    <h2
      className={cn("mt-14 mb-4 text-2xl tracking-tight text-balance", className)}
      {...props}
    />
  ),
  h3: ({ className, ...props }: ComponentProps<"h3">) => (
    <h3 className={cn("mt-10 mb-3 text-lg tracking-tight", className)} {...props} />
  ),
  p: ({ className, ...props }: ComponentProps<"p">) => (
    <p className={cn("my-5 leading-relaxed text-muted", className)} {...props} />
  ),
  ul: ({ className, ...props }: ComponentProps<"ul">) => (
    <ul
      className={cn("my-5 list-disc space-y-2 pl-5 text-muted", className)}
      {...props}
    />
  ),
  ol: ({ className, ...props }: ComponentProps<"ol">) => (
    <ol
      className={cn("my-5 list-decimal space-y-2 pl-5 text-muted", className)}
      {...props}
    />
  ),
  a: ({ className, ...props }: ComponentProps<"a">) => (
    <a
      className={cn(
        "text-blanco underline underline-offset-4 hover:text-lima",
        className,
      )}
      {...props}
    />
  ),
  hr: () => <hr className="my-14 border-line" />,
  em: ({ className, ...props }: ComponentProps<"em">) => (
    <em className={cn(hostGroteskItalic.className, className)} {...props} />
  ),
  strong: ({ className, ...props }: ComponentProps<"strong">) => (
    <strong className={cn("font-semibold text-blanco", className)} {...props} />
  ),
  img: ({ className, alt, ...props }: ComponentProps<"img">) => (
    // Markdown puro (![]()) no trae dimensiones, así que acá no se puede usar
    // next/image. Para imágenes importantes usar <Figure /> en el .mdx.
    // biome-ignore lint/performance/noImgElement: sin width/height desde markdown
    <img
      className={cn("my-10 w-full rounded-lg", className)}
      alt={alt ?? ""}
      loading="lazy"
      {...props}
    />
  ),
  Figure,
  Grid,
  CaseStory,
  Quote,
};
