const IMG = "https://image.tmdb.org/t/p/w500";

const CATALOG = [
  { id: "76479", type: "tv", title: "The Boys", year: "2019", overview: "Une équipe traque des super-héros corrompus.", poster: IMG + "/mY7SeH4HFFxW1hiI6cWuwCRKptN.jpg", backdrop: "https://image.tmdb.org/t/p/original/mY7SeH4HFFxW1hiI6cWuwCRKptN.jpg", genres: ["Action", "Drame"] },
  { id: "1399", type: "tv", title: "Game of Thrones", year: "2011", overview: "Luttes de pouvoir dans les Sept Couronnes.", poster: IMG + "/u3bZgnGQ9T01sWNhyveQz0wH0Hl.jpg", genres: ["Fantasy", "Drame"] },
  { id: "1396", type: "tv", title: "Breaking Bad", year: "2008", overview: "Un prof de chimie bascule dans le crime.", poster: IMG + "/ggFHVNu6YYI5L9pCfOacjizRGt.jpg", genres: ["Crime", "Drame"] },
  { id: "66732", type: "tv", title: "Stranger Things", year: "2016", overview: "Mystères et monde inversé à Hawkins.", poster: IMG + "/56v2KjBlU4XaOv9rVYEQypROD7P.jpg", genres: ["Science-Fiction", "Horreur"] },
  { id: "100088", type: "tv", title: "The Last of Us", year: "2023", overview: "Survie après une pandémie fongique.", poster: IMG + "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg", genres: ["Drame", "Action"] },
  { id: "82856", type: "tv", title: "The Mandalorian", year: "2019", overview: "Un chasseur de primes dans la galaxie.", poster: IMG + "/sWgBv7LV2PRoQgkxwlibdGXKz1S.jpg", genres: ["Science-Fiction", "Action"] },
  { id: "94605", type: "tv", title: "Arcane", year: "2021", overview: "Sœurs divisées à Piltover et Zaun.", poster: IMG + "/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg", genres: ["Animation", "Action"] },
  { id: "95557", type: "tv", title: "Invincible", year: "2021", overview: "Un ado découvre ses pouvoirs.", poster: IMG + "/cMD9Ygz11zjJzAovURpO75Qg7rT.jpg", genres: ["Animation", "Action"] },
  { id: "106379", type: "tv", title: "Fallout", year: "2024", overview: "Aventure dans un monde post-nucléaire.", poster: IMG + "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", genres: ["Science-Fiction", "Action"] },
  { id: "84958", type: "tv", title: "Loki", year: "2021", overview: "Le dieu de la malice traverse le temps.", poster: IMG + "/or06FN3Dka5tukK1e9sl16pB3iy.jpg", genres: ["Fantasy", "Action"] },
  { id: "37854", type: "anime", title: "One Piece", year: "1999", overview: "Luffy part à la recherche du One Piece.", poster: IMG + "/cMD9Ygz11zjJzAovURpO75Qg7rT.jpg", anilist: 21, genres: ["Anime", "Aventure"] },
  { id: "85942", type: "anime", title: "Demon Slayer", year: "2019", overview: "Tanjiro combat les démons.", poster: IMG + "/xUfRZu2mi8jH6SzQEJGP6tjBuYj.jpg", anilist: 108714, genres: ["Anime", "Action"] },
  { id: "85608", type: "anime", title: "Jujutsu Kaisen", year: "2020", overview: "Exorcistes contre malédictions.", poster: IMG + "/xppeysfvDKVx775MFuH8Z9BlpMk.jpg", anilist: 108719, genres: ["Anime", "Action"] },
  { id: "65930", type: "anime", title: "One Punch Man", year: "2015", overview: "Un héros trop puissant.", poster: IMG + "/cMD9Ygz11zjJzAovURpO75Qg7rT.jpg", anilist: 100999, genres: ["Anime", "Comédie"] },
  { id: "117098", type: "anime", title: "Chainsaw Man", year: "2022", overview: "Démons, contrats et tronçonneuse.", poster: IMG + "/xppeysfvDKVx775MFuH8Z9BlpMk.jpg", anilist: 115972, genres: ["Anime", "Action"] },
  { id: "603", type: "movie", title: "The Matrix", year: "1999", overview: "La réalité n'est qu'une simulation.", poster: IMG + "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg", genres: ["Science-Fiction", "Action"] },
  { id: "299536", type: "movie", title: "Avengers: Infinity War", year: "2018", overview: "Les héros face à Thanos.", poster: IMG + "/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg", genres: ["Action", "Science-Fiction"] },
  { id: "299534", type: "movie", title: "Avengers: Endgame", year: "2019", overview: "La bataille finale.", poster: IMG + "/or06FN3Dka5tukK1e9sl16pB3iy.jpg", genres: ["Action", "Science-Fiction"] },
  { id: "634649", type: "movie", title: "Spider-Man: No Way Home", year: "2021", overview: "Multivers et responsabilités.", poster: IMG + "/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg", genres: ["Action", "Aventure"] },
  { id: "438631", type: "movie", title: "Dune", year: "2021", overview: "Arrakis, épices et destin.", poster: IMG + "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", genres: ["Science-Fiction", "Aventure"] },
  { id: "361743", type: "movie", title: "Top Gun: Maverick", year: "2022", overview: "Retour dans le cockpit.", poster: IMG + "/62HCnUTziyWcpDaBO2i1DX17ljH.jpg", genres: ["Action", "Drame"] },
  { id: "27205", type: "movie", title: "Inception", year: "2010", overview: "Rêves dans les rêves.", poster: IMG + "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg", genres: ["Science-Fiction", "Thriller"] },
  { id: "155", type: "movie", title: "The Dark Knight", year: "2008", overview: "Batman face au Joker.", poster: IMG + "/qJ2tW6WMUDux911r6m7haRef0WH.jpg", genres: ["Action", "Crime"] },
  { id: "122", type: "movie", title: "Le Seigneur des anneaux : Le Retour du roi", year: "2003", overview: "La guerre pour la Terre du Milieu.", poster: IMG + "/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg", genres: ["Fantasy", "Aventure"] }
];

const MANGA = [
  { slug: "one-piece", title: "One Piece", type: "manga", genres: ["Action", "Aventure"] },
  { slug: "jujutsu-kaisen", title: "Jujutsu Kaisen", type: "manga", genres: ["Action"] },
  { slug: "chainsaw-man", title: "Chainsaw Man", type: "manga", genres: ["Action"] },
  { slug: "solo-leveling", title: "Solo Leveling", type: "manhwa", genres: ["Action"] },
  { slug: "tower-of-god", title: "Tower of God", type: "manhwa", genres: ["Aventure"] },
  { slug: "berserk", title: "Berserk", type: "manga", genres: ["Action", "Drame"] },
  { slug: "vinland-saga", title: "Vinland Saga", type: "manga", genres: ["Action", "Drame"] },
  { slug: "demon-slayer-kimetsu-no-yaiba", title: "Demon Slayer", type: "manga", genres: ["Action"] }
];

function byGenre(genre) {
  return CATALOG.filter((c) => (c.genres || []).includes(genre));
}
function byType(type) {
  if (type === "Séries") return CATALOG.filter((c) => c.type === "tv");
  if (type === "Films") return CATALOG.filter((c) => c.type === "movie");
  if (type === "Anime") return CATALOG.filter((c) => c.type === "anime");
  return CATALOG.slice();
}

window.CATALOG = CATALOG;
window.MANGA = MANGA;
window.byGenre = byGenre;
window.byType = byType;
