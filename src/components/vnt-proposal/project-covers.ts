type Cover = {
  surface: string;
  position?: string;
  photo: { src: string; width: number; height: number };
};

const covers: Record<string, Cover> = {
  luquisound: {
    surface: "#392d12",
    position: "50% 44%",
    photo: {
      src: "/vista-vnt/luquisound.jpg",
      width: 420,
      height: 543,
    },
  },
  "el-faraon-catering": {
    surface: "#3f2016",
    position: "50% 50%",
    photo: {
      src: "/vista-vnt/portadas/el-faraon-catering-salon.webp",
      width: 2048,
      height: 1255,
    },
  },
  argenpel: {
    surface: "#12333c",
    position: "40% 50%",
    photo: {
      src: "/vista-vnt/portadas/argenpel.webp",
      width: 1600,
      height: 956,
    },
  },
  "mat-pilates": {
    surface: "#33233c",
    position: "37% 50%",
    photo: {
      src: "/vista-vnt/portadas/mat-pilates.webp",
      width: 1800,
      height: 1012,
    },
  },
  "akdemia-autoescuela": {
    surface: "#152b43",
    position: "50% 100%",
    photo: {
      src: "/vista-vnt/portadas/akdemia-autoescuela.webp",
      width: 940,
      height: 1672,
    },
  },
  aleatur: {
    surface: "#35302a",
    position: "48% 50%",
    photo: {
      src: "/vista-vnt/portadas/aleatur.jpg",
      width: 640,
      height: 640,
    },
  },
  "luquisound-cotizador": {
    surface: "#392d12",
    position: "50% 60%",
    photo: {
      src: "/vista-vnt/portadas/luquisound-cotizador-interior.webp",
      width: 1082,
      height: 1920,
    },
  },
  "rodrigo-stampone": {
    surface: "#3c2522",
    position: "50% 43%",
    photo: {
      src: "/vista-vnt/portadas/rodrigo-stampone-sin-borde.webp",
      width: 736,
      height: 918,
    },
  },
};

export function getCoverDesign(slug: string, cover?: string) {
  const c = Object.hasOwn(covers, slug) ? covers[slug] : undefined;
  const photograph = cover
    ? { src: cover, width: 244, height: 370 }
    : { src: "/brand/isotipo-lime.svg", width: 1394, height: 1170 };
  return {
    ...(c?.photo ?? photograph),
    surface: c?.surface ?? "#201b29",
    position: c?.position ?? "50% 50%",
  };
}

const socialCovers = new Set(
  [
    "akdemia-autoescuela",
    "aleatur",
    "argenpel",
    "el-faraon-catering",
    "luquisound",
    "luquisound-cotizador",
    "mat-pilates",
    "rodrigo-stampone",
  ].map((slug) => `/projects/${slug}/portada-studio-v6.webp`),
);

export function getProjectSocialImage(url: string, alt: string) {
  return socialCovers.has(url)
    ? { url, alt, width: 1600, height: 1040, type: "image/webp" }
    : { url, alt };
}
