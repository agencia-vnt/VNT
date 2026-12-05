export type ProjectPreview = {
  desktop: { url: string; image: string };
  mobile: { url: string; image: string };
};

const previews: Record<string, ProjectPreview> = {
  "mat-pilates": {
    desktop: {
      url: "https://matpilatescn.com/",
      image: "/projects/mat-pilates/desktop.webp",
    },
    mobile: {
      url: "https://matpilatescn.com/",
      image: "/projects/mat-pilates/mobile.webp",
    },
  },
  argenpel: {
    desktop: {
      url: "https://argen-pel.com.ar/productos/higienico",
      image: "/projects/argenpel/desktop.webp",
    },
    mobile: {
      url: "https://argen-pel.com.ar/productos/higienico",
      image: "/projects/argenpel/mobile.webp",
    },
  },
  "el-faraon-catering": {
    desktop: {
      url: "https://elfaraoncatering.com.ar/",
      image: "/projects/el-faraon-catering/cover.webp",
    },
    mobile: {
      url: "https://elfaraoncatering.com.ar/menu/corpo/",
      image: "/projects/el-faraon-catering/menu-mobile.webp",
    },
  },
  "akdemia-autoescuela": {
    desktop: {
      url: "https://akdemiaautoescuela.vercel.app/",
      image: "/projects/akdemia-autoescuela/cover.webp",
    },
    mobile: {
      url: "https://akdemiaautoescuela.vercel.app/",
      image: "/projects/akdemia-autoescuela/mobile.webp",
    },
  },
  aleatur: {
    desktop: {
      url: "https://aleatur.vercel.app/catalogo",
      image: "/projects/aleatur/desktop.webp",
    },
    mobile: {
      url: "https://aleatur.vercel.app/catalogo",
      image: "/projects/aleatur/mobile.webp",
    },
  },
  luquisound: {
    desktop: {
      url: "https://luquisound.com/",
      image: "/projects/luquisound/landing-desktop.webp",
    },
    mobile: {
      url: "https://luquisound.com/",
      image: "/projects/luquisound/landing-mobile.webp",
    },
  },
  "rodrigo-stampone": {
    desktop: {
      url: "https://rodristampone.events/",
      image: "/projects/rodrigo-stampone/desktop.webp",
    },
    mobile: {
      url: "https://rodristampone.events/",
      image: "/projects/rodrigo-stampone/mobile.webp",
    },
  },
};

export function getProjectPreview(slug: string): ProjectPreview | undefined {
  return Object.hasOwn(previews, slug) ? previews[slug] : undefined;
}
