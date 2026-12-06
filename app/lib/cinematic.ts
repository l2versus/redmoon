export const lunarScenes = {
  penumbra: {
    poster: "/media/penumbra.webp",
    atlas: { directory: "/media/frames/origem", width: 640, height: 582, frames: 82 },
  },
  approach: {
    poster: "/media/aproximacao.webp",
    atlas: { directory: "/media/frames/beyond", width: 640, height: 360, frames: 180 },
  },
} as const;

export const chapters = {
  origin: { id: "origem", text: "Toda grande transformação começa com uma ideia." },
  beyond: { id: "espaco", text: "Mas uma ideia só ganha força quando sai do papel." },
  earth: { id: "terra", text: "Ideias não têm fronteiras." },
  creation: { id: "criacao", text: "Transformamos ideias em tecnologia real." },
  reveal: { id: "identidade", text: "O futuro não se espera. Se constrói." },
} as const;

export const upcomingShots = [
  { id: "terra", chapter: chapters.earth.id, video: null, poster: null },
  { id: "cidade", chapter: chapters.creation.id, video: null, poster: null },
  { id: "janela", chapter: chapters.creation.id, video: null, poster: null },
  { id: "programador", chapter: chapters.creation.id, video: null, poster: null },
];
