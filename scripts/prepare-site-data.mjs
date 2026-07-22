import fs from "node:fs";

const pages = JSON.parse(fs.readFileSync("scrape/pages.json", "utf8"));
const posts = JSON.parse(fs.readFileSync("scrape/posts.json", "utf8"));

const SITE = "https://www.silvatourpantanal.com";

const COPY_FIXES = [
  [/\btem\b/g, "team"],
  [/\bIntermidiate\b/g, "Intermediate"],
  [/\bintermidiate\b/g, "intermediate"],
  [/\bconfortable\b/g, "comfortable"],
  [/\bconfort\b/g, "comfort"],
  [/\bacommodation\b/g, "accommodation"],
  [/\bacommodations\b/g, "accommodations"],
  [/\bacommodating\b/g, "accommodating"],
  [/\baccommodation\b/g, "accommodation"],
  [/\bacommodation\b/g, "accommodation"],
  [/\bacommodations\b/g, "accommodations"],
  [/\baslo\b/g, "also"],
  [/\baslo\b/gi, "also"],
  [/\bproffessionals\b/g, "professionals"],
  [/\bproffessional\b/g, "professional"],
  [/\bdevided\b/g, "divided"],
  [/\bexperiece\b/g, "experience"],
  [/\bhundread\b/g, "hundred"],
  [/\bCertaninly\b/g, "Certainly"],
  [/\bimportantant\b/g, "important"],
  [/\benphasize\b/g, "emphasize"],
  [/\bministery\b/g, "ministry"],
  [/\bitinararies\b/g, "itineraries"],
  [/\bItinararies\b/g, "Itineraries"],
  [/\bexemple\b/g, "example"],
  [/\bespecial\b/g, "especially"],
  [/\baboudance\b/g, "abundance"],
  [/\bbeaties\b/g, "beauties"],
  [/\bHowerver\b/g, "However"],
  [/\bhadicaps\b/g, "handicaps"],
  [/\bresposability\b/g, "responsibility"],
  [/\bpreffer\b/g, "prefer"],
  [/\bpicknick\b/g, "picnic"],
  [/\bSurelly\b/g, "Surely"],
  [/\bregistrate\b/g, "record"],
  [/\bcertificated\b/g, "certified"],
  [/\bThre,\b/g, "There,"],
  [/\bDeers\b/g, "deer"],
  [/\bnightafari\b/g, "night safari"],
  [/\bmornig\b/g, "morning"],
  [/\bwull\b/g, "will"],
  [/\bont the river\b/g, "on the river"],
  [/all meals,water/g, "all meals, water"],
  [/then,your/g, "then, your"],
  [/\bgerman\b/g, "German"],
  [/\benglish\b/g, "English"],
  [/\bmarch, 24th\b/g, "March, 24th"],
  [/\bdec, 14th\b/g, "Dec, 14th"],
  [/\bformular\b/g, "form"],
  [/\btry clarify\b/g, "try to clarify"],
  [/\bin the right page\b/g, "on the right page"],
  [/\bthus, do not\b/g, "therefore, do not"],
  [/\bBrazilian ministery\b/g, "Brazilian Ministry"],
  [/\bBrazilian ministry\b/g, "Brazilian Ministry"],
  [/\bbrazilian\b/g, "Brazilian"],
  [/\bamazon\b/g, "Amazon"],
  [/\bcoutry\b/g, "country"],
  [/\bFinaly\b/g, "Finally"],
  [/\bForthwith\b/g, "Afterward"],
  [/\bforthwith\b/g, "afterward"],
  [/\bEspecial\b/g, "Special"],
  [/\bthe rooms in the lodge is\b/gi, "the rooms in the lodge are"],
  [/\bthe tours begins\b/gi, "the tours begin"],
  [/\ball our Pantanal tour begins\b/gi, "all our Pantanal tours begin"],
  [/\bIn order, to reach excellence\./g, "In order to reach excellence."],
  [/\beach of our tours are exclusive and they are developed to each client needs\b/g, "each of our tours is exclusive and developed around each client's needs"],
  [/\bphotographers, similarly, for naturalistic travellers\b/g, "photographers, and naturalistic travellers"],
  [/\bwe arrange you exclusive private Pantanal safari\b/g, "we arrange exclusive private Pantanal safaris"],
  [/\bbeing flexible to the clients\b/g, "being flexible for clients"],
  [/\ban specific animal\b/g, "a specific animal"],
  [/\bjaguar tour\s+begin in Cuiabá/g, "jaguar tours begin in Cuiabá"],
  [/\bthe jaguar tour\s+begin in Cuiabá/g, "jaguar tours begin in Cuiabá"],
  [/\bit is the begin of the Transpantaneira\b/g, "it is the beginning of the Transpantaneira"],
  [/\bthis creatures\b/g, "these creatures"],
  [/\btake the most of this experience\b/g, "make the most of this experience"],
  [/\bwonderful time Pantanal\b/g, "wonderful time in the Pantanal"],
  [/\bthe tours begin always\b/g, "the tours always begin"],
  [/15:00 pm\.In/g, "15:00 pm. In"],
  [/\bPocone\b/g, "Poconé"],
  [/\bTripadvisor under\b/g, "Tripadvisor"],
  [/\btripadvisor under\b/g, "Tripadvisor"],
  [/\bmai, 14th\b/g, "May, 14th"],
  [/\bOur Tour Agency\b/g, "our tour agency"],
];

function polishCopy(value = "") {
  return COPY_FIXES.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), value);
}

function decodeText(value = "") {
  return polishCopy(value
    .replace(/<[^>]*>/g, " ")
    .replace(/&#8217;/g, "'")
    .replace(/&#038;/g, "&")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;|\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim());
}

function normalizeTitle(value = "") {
  return decodeText(value);
}

function extractImageUrls(html = "") {
  const urls = new Set();
  const re = /https:\/\/www\.silvatourpantanal\.com\/wp-content\/uploads\/[^"')\s<>]+/g;
  for (const match of html.matchAll(re)) {
    const clean = match[0].replace(/&#038;.*/, "").replace(/[,]+$/, "");
    if (/\.(jpe?g|png|webp)$/i.test(clean)) urls.add(clean);
  }
  return [...urls];
}

function cleanHtml(html = "") {
  return polishCopy(html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "")
    .replace(/<p[^>]*>\s*Lorem ipsum[\s\S]*?<\/p>/gi, "")
    .replace(/\sdata-[a-z0-9_-]+="[^"]*"/gi, "")
    .replace(/\sclass="[^"]*"/gi, "")
    .replace(/\sstyle="[^"]*"/gi, "")
    .replace(/\saria-hidden="[^"]*"/gi, "")
    .replace(/<img(?![^>]*\sloading=)/gi, '<img loading="lazy"')
    .replace(/<a\s+href="https:\/\/www\.silvatourpantanal\.com\/([^"]*)"/gi, '<a href="/$1"')
    .replace(/href="https:\/\/www\.silvatourpantanal\.com"/gi, 'href="/"')
    .replace(/<\/?(section|div|span)[^>]*>/gi, "")
    .replace(/\n\s*\n/g, "\n")
    .trim());
}

function record(item, type) {
  const contentHtml = cleanHtml(item.content?.rendered || "");
  const images = extractImageUrls(item.content?.rendered || "");
  const featuredImage =
    item.yoast_head_json?.og_image?.[0]?.url ||
    item.yoast_head_json?.schema?.["@graph"]?.find?.((entry) => entry.thumbnailUrl)?.thumbnailUrl ||
    images[0] ||
    "";

  return {
    id: item.id,
    type,
    title: normalizeTitle(item.title?.rendered || ""),
    slug: item.slug,
    path: item.slug === "tour-pantanal" ? "/" : `/${item.slug}/`,
    originalUrl: item.link,
    excerpt: decodeText(item.excerpt?.rendered || "").replace(/\[&hellip;\]$/, "").trim(),
    date: item.date,
    modified: item.modified,
    featuredImage,
    images,
    contentHtml,
  };
}

const pageRecords = pages.map((page) => record(page, "page"));
const postRecords = posts.map((post) => record(post, "post"));
const homePage = pageRecords.find((page) => page.slug === "tour-pantanal");
const aboutPage = pageRecords.find((page) => page.slug === "pantanal-guide");
const contactPage = pageRecords.find((page) => page.slug === "pantanal-agency-contact");
const newsPage = pageRecords.find((page) => page.slug === "pantanal-safari-news");

function paragraphs(html = "") {
  const values = [];
  const re = /<(p|li|h[1-6])[^>]*>([\s\S]*?)<\/\1>/gi;
  for (const match of html.matchAll(re)) {
    const text = decodeText(match[2]);
    if (text && text !== "READ MORE" && !text.startsWith("Lorem ipsum")) {
      values.push({ tag: match[1].toLowerCase(), text });
    }
  }
  return values;
}

function imageBeforeText(html = "") {
  const entries = [];
  const re = /<img[^>]+>|<(h[1-6]|p)[^>]*>([\s\S]*?)<\/\1>/gi;
  let currentImage = "";
  for (const match of html.matchAll(re)) {
    if (match[0].startsWith("<img")) {
      currentImage = match[0].match(/\ssrc="([^"]+)"/)?.[1] || currentImage;
      continue;
    }
    const text = decodeText(match[2]);
    if (text && !text.startsWith("Lorem ipsum")) {
      entries.push({ tag: match[1].toLowerCase(), text, image: currentImage });
    }
  }
  return entries;
}

const homeRaw = pages.find((page) => page.slug === "tour-pantanal")?.content?.rendered || "";
const homeEntries = imageBeforeText(homeRaw);
const homeTexts = paragraphs(homeRaw);

const tourPairs = [];
for (let i = 0; i < homeEntries.length; i += 1) {
  const heading = homeEntries[i];
  const body = homeEntries[i + 1];
  if (
    heading?.tag === "h2" &&
    body?.tag === "p" &&
    /nights|safari/i.test(heading.text) &&
    body.image
  ) {
    tourPairs.push({
      title: heading.text,
      description: body.text,
      image: body.image,
      path: /jaguar/i.test(heading.text) ? "/jaguar-expeditions/" : "/pantanal_trip/",
    });
  }
}

const testimonialText = decodeText(
  (homeRaw.match(/Rated by[\s\S]*?(?=<img|<\/body>|$)/i)?.[0] || "")
    .replace(/<path[\s\S]*?<\/path>/gi, "")
);

const galleryImages = [
  ...(homePage?.images || []),
  ...(aboutPage?.images || []),
  ...(newsPage?.images || []),
]
  .filter((url) => !/logo|cropped-cropped-arara|trip-pantanal/i.test(url))
  .filter((url, index, arr) => arr.indexOf(url) === index)
  .slice(0, 16);

const biologyPosts = postRecords
  .filter((post) => /jaguar|anteater|anaconda|toucan|jabiru|sustainable|pantanal/i.test(post.title))
  .slice(0, 6);

const nav = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/pantanal-guide/" },
  {
    label: "Tours",
    children: [
      { label: "Nobres tours", path: "/nobres-tours/" },
      { label: "Wildlife tour", path: "/pantanal_trip/" },
      { label: "Jaguar Expeditions", path: "/jaguar-expeditions/" },
      { label: "Photo Tour", path: "/pantanal-photography-jaguar-photography/" },
    ],
  },
  {
    label: "Lodges",
    children: [
      { label: "Transpantaneira lodges", group: true },
      { label: "Pousada Safari do Jaguar", path: "/pantanal-lodge/" },
      { label: "Rio Claro Lodge", path: "/rio-claro-lodge/" },
      { label: "Pouso Alegre Lodge", path: "/pouso-alegre-lodge/" },
      { label: "Piuval lodge", path: "/piuval-lodge/" },
      { label: "Porto Jofre lodges", group: true },
      { label: "Porto Jofre Pantanal lodge", path: "/porto-jofre-pantanal-lodge/" },
      { label: "Berço Pantaneiro lodge", path: "/berco-pantaneiro-lodge/" },
      { label: "Dona Onça Jaguar Lodge", path: "/dona-onca-jaguar-lodge/" },
    ],
  },
  { label: "News", path: "/pantanal-safari-news/" },
  { label: "Contact", path: "/pantanal-agency-contact/" },
];

const data = {
  generatedFrom: SITE,
  logo: "https://www.silvatourpantanal.com/wp-content/uploads/2022/08/cropped-logo-silva-tour.png",
  aliases: {
    "/contact-pantanal-tour-reservation/": "/pantanal-agency-contact/",
    "/contact-pantanal-tour-reservation": "/pantanal-agency-contact/",
  },
  nav,
  footer: {
    hours: [
      "Monday to Friday: 08:00 - 18:00",
      "Saturday: 08:00 - 12:00",
      "Sunday and Holiday: Closed",
    ],
    phone: "55 (65) 99922-3295",
    phones: ["+55 65 9922-3295", "+55 65 99922-3295"],
    email: "silvapantanaltour@gmail.com",
    company: [
      "Silva Tour Pantanal",
      "CNPJ: 54.699.300/0001-30",
      "Cadastur: 13.046489.10.0001-2",
      "Rua Papagaio, 01",
      "Recanto dos Pássaros I,",
      "Quadra 25 Cep 78.074-138",
      "Cuiabá-MT | Brasil",
    ],
  },
  home: {
    heroTitle: homeTexts.find((item) => item.tag === "h1")?.text || homePage.title,
    heroEyebrow: homeTexts.find((item) => item.tag === "h2")?.text || "",
    heroImage:
      "https://www.silvatourpantanal.com/wp-content/uploads/2022/08/tela-de-login-pantanal.jpg",
    intro:
      homeTexts.find((item) => item.text.startsWith("Silva Tour Pantanal is a Tour Agency"))?.text ||
      homePage.excerpt,
    tours: tourPairs,
    experienceBlocks: homeTexts
      .filter((item) =>
        [
          "Pantanal Tour",
          "Pantanal safari and Jaguar safari flexibility.",
          "Jaguar tour.",
          "Pantanal Tour.",
          "Pantanal tour. What to bring?",
        ].includes(item.text)
      )
      .map((heading) => {
        const startIndex = homeTexts.indexOf(heading);
        const body = homeTexts
          .slice(startIndex + 1, startIndex + 4)
          .filter((item) => item.tag === "p")
          .map((item) => item.text);
        return { title: heading.text, body };
      }),
    galleryImages,
    testimonials: testimonialText ? [testimonialText] : [],
    about: {
      title: aboutPage?.title || "About us",
      path: aboutPage?.path || "/pantanal-guide/",
      excerpt: aboutPage?.excerpt || "",
      image: aboutPage?.featuredImage || aboutPage?.images?.[0] || "",
    },
    biologyPosts,
    contact: {
      title: contactPage?.title || "Contact",
      path: contactPage?.path || "/pantanal-agency-contact/",
      excerpt: contactPage?.excerpt || "",
    },
  },
  pages: pageRecords,
  posts: postRecords,
};

fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/siteData.json", `${JSON.stringify(data, null, 2)}\n`);
