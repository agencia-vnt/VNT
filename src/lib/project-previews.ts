export type ProjectPreview = {
  desktop: { url: string };
  mobile: { url: string };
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
    desktop: {
      url: "https://argen-pel.com.ar/",
    },
    mobile: {
      url: "https://argen-pel.com.ar/",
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
      url: "https://www.aleaturperfumes.com.ar/",
    },
    mobile: {
      url: "https://www.aleaturperfumes.com.ar/catalogo",
    },
  },
  luquisound: {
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

// The embedded site responds to this width, not to the size of the scaled frame.
export function getProjectViewport(slug: string, compact: boolean) {
  if (compact) {
    return { width: 390, height: slug === "el-faraon-catering" ? 720 : 760 };
  }
  // Keep the catalog above its 1330px desktop breakpoint. Use the same 16:10
  // ratio as the other desktop cases so the outer preview has the same size.
  if (slug === "argenpel") return { width: 1440, height: 900 };
  return { width: 1280, height: slug === "el-faraon-catering" ? 720 : 800 };
}

export function getFallbackScreen(slug: string, selected: 0 | 1, compact: boolean) {
  if (slug === "aleatur") {
    const page = selected === 0 ? "home" : "catalog";
    const device = compact ? "mobile" : "desktop";
    return {
      src: `/vista-vnt/casos/aleatur-${page}-${device}.webp`,
      ...getProjectViewport(slug, compact),
    };
  }
  if (slug === "el-faraon-catering" && selected === 0) {
    return { src: "/vista-vnt/casos/faraon-tour-inicio.webp", width: 1920, height: 1080 };
  }
  return {
    src: `/vista-vnt/casos/${slug}-${selected ? "mobile" : "desktop"}.webp`,
    width: selected ? 780 : 1600,
    height: selected ? 1520 : 1000,
  };
}
