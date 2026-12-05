type ContactCapture = { src: string; width: number; height: number };

export type ProjectPreview = {
  desktop: { url: string };
  mobile: { url: string };
  // Sites with a real form use screenshots in the portfolio, never an editable embed.
  contact?: { url: string; desktop: ContactCapture; mobile: ContactCapture };
};

const previews: Record<string, ProjectPreview> = {
  "mat-pilates": {
    desktop: {
      url: "https://matpilatescn.com/",
    },
    mobile: {
      url: "https://matpilatescn.com/",
    },
  },
  argenpel: {
    contact: {
      url: "https://argen-pel.com.ar/contacto",
      desktop: {
        src: "/vista-vnt/casos/argenpel-contact-desktop.webp",
        width: 1440,
        height: 1998,
      },
      mobile: {
        src: "/vista-vnt/casos/argenpel-contact-mobile.webp",
        width: 375,
        height: 1761,
      },
    },
    desktop: {
      url: "https://argen-pel.com.ar/productos/higienico",
    },
    mobile: {
      url: "https://argen-pel.com.ar/productos/higienico",
    },
  },
  "el-faraon-catering": {
    desktop: {
      url: "https://elfaraoncatering.com.ar/",
    },
    mobile: {
      url: "https://elfaraoncatering.com.ar/menu/corpo/",
    },
  },
  "akdemia-autoescuela": {
    desktop: {
      url: "https://akdemiaautoescuela.vercel.app/",
    },
    mobile: {
      url: "https://akdemiaautoescuela.vercel.app/",
    },
  },
  aleatur: {
    desktop: {
      url: "https://aleatur.vercel.app/catalogo",
    },
    mobile: {
      url: "https://aleatur.vercel.app/catalogo",
    },
  },
  luquisound: {
    contact: {
      url: "https://luquisound.com/contacto.html",
      desktop: {
        src: "/vista-vnt/casos/luquisound-contact-desktop.webp",
        width: 2160,
        height: 1350,
      },
      mobile: {
        src: "/vista-vnt/casos/luquisound-contact-mobile.webp",
        width: 585,
        height: 1266,
      },
    },
    desktop: {
      url: "https://luquisound.com/",
    },
    mobile: {
      url: "https://luquisound.com/",
    },
  },
  "rodrigo-stampone": {
    desktop: {
      url: "https://rodristampone.events/",
    },
    mobile: {
      url: "https://rodristampone.events/",
    },
  },
};

export function getProjectPreview(slug: string): ProjectPreview | undefined {
  return Object.hasOwn(previews, slug) ? previews[slug] : undefined;
}
