import { NextRequest, NextResponse } from 'next/server'
import * as path from 'node:path'
import * as fs from 'node:fs'

function loadBotEnvironment() {
  const candidates = [
    path.resolve(process.cwd(), '..', 'bot', '.env'),
    path.resolve(process.cwd(), 'bot', '.env'),
  ]
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
    }
  }
}

loadBotEnvironment()

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const CMS_API_TOKEN = process.env.CMS_API_TOKEN || ''
const NEC_URL = 'https://nec.gov.ss/en'
const SSBC_URL = 'https://www.ssbc.gov.ss/'
const DEVELOPMENT_SOURCES = [
  { name: 'Office of the President', url: 'https://www.op.gov.ss/' },
  { name: 'SSBC News', url: 'https://www.ssbc.gov.ss/' },
  { name: 'SSBC YouTube', url: 'https://www.youtube.com/@ssbcofficial' },
  { name: 'MICTPS Leadership', url: 'https://mictps.gov.ss/about-us/leadership/' },
  { name: 'SPLM Secretary General', url: 'https://splm.ss/secretary-general' },
  { name: 'Upper Nile State Governor Facebook', url: 'https://www.facebook.com/search/pages/?q=Office+of+the+Governor+Upper+Nile+State' },
  { name: 'James Koang Chuol Facebook', url: 'https://www.facebook.com/search/people/?q=James+Koang+Chuol' },
  { name: 'SSBC News Facebook', url: 'https://www.facebook.com/search/pages/?q=SSBC+News' },
]
let necNewsCache: { expires: number; items: Array<{ title: string; summary: string; url: string }> } =
  { expires: 0, items: [] }
let necNoticeCache: { expires: number; items: Array<{ title: string; summary: string; url: string }> } =
  { expires: 0, items: [] }

function decodeNecHtml(value = '') {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&rsquo;|&#8217;/gi, "'")
    .replace(/&ndash;|&#8211;/gi, '-')
    .replace(/&mdash;|&#8212;/gi, '-')
    .replace(/\s+/g, ' ')
    .trim()
}

function getNecMeta(html: string, property: string) {
  const direct = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
    'i',
  )
  const reversed = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`,
    'i',
  )
  const match = html.match(direct) || html.match(reversed)
  return match ? decodeNecHtml(match[1]) : null
}

async function fetchNecText(url: string) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'DomaCommunityPlatform/1.0' },
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error(`NEC returned HTTP ${response.status}`)
  return response.text()
}

async function getLatestNecNews(limit = 3) {
  if (Date.now() < necNewsCache.expires) return necNewsCache.items.slice(0, limit)
  const html = await fetchNecText(`${NEC_URL}/media/news`)
  const urls: string[] = []
  const pattern = /href=["'](https?:\/\/nec\.gov\.ss\/en\/news\/[^"'?#]+)["']/gi
  let match: RegExpExecArray | null
  while ((match = pattern.exec(html)) && urls.length < limit) {
    if (!urls.includes(match[1])) urls.push(match[1])
  }

  const items = []
  for (const url of urls) {
    try {
      const article = await fetchNecText(url)
      items.push({
        title: getNecMeta(article, 'og:title') || 'South Sudan election update',
        summary: getNecMeta(article, 'og:description') || '',
        url,
      })
    } catch {
      items.push({ title: 'South Sudan election update', summary: '', url })
    }
  }
  necNewsCache = { expires: Date.now() + 10 * 60 * 1000, items }
  return items
}

async function getLatestNecAnnouncements(limit = 3) {
  if (Date.now() < necNoticeCache.expires) return necNoticeCache.items.slice(0, limit)
  const html = await fetchNecText(`${NEC_URL}/announcements`)
  const items: Array<{ title: string; summary: string; url: string }> = []
  const seen = new Set<string>()
  const pattern = /href=["'](https?:\/\/nec\.gov\.ss\/en\/announcements\/[^"'?#]+)["']/gi
  let match: RegExpExecArray | null
  while ((match = pattern.exec(html)) && items.length < limit) {
    if (seen.has(match[1])) continue
    seen.add(match[1])
    try {
      const notice = await fetchNecText(match[1])
      items.push({
        title: getNecMeta(notice, 'og:title') || 'NEC public notice',
        summary: getNecMeta(notice, 'og:description') || '',
        url: match[1],
      })
    } catch {
      items.push({ title: 'NEC public notice', summary: '', url: match[1] })
    }
  }
  necNoticeCache = { expires: Date.now() + 10 * 60 * 1000, items }
  return items
}

async function getSsbcDevelopmentNews(limit = 5) {
  const html = await fetchNecText(SSBC_URL)
  const items: Array<{ title: string; url: string }> = []
  const seen = new Set<string>()
  const pattern = /href=["'](news-detail\.php\?cat=news&id=\d+)["'][^>]*>([\s\S]*?)<\/a>/gi
  let match: RegExpExecArray | null
  while ((match = pattern.exec(html)) && items.length < limit) {
    const url = `${SSBC_URL}${match[1]}`
    if (seen.has(url)) continue
    seen.add(url)
    const title = decodeNecHtml(match[2]).replace(/^.*?\b/, '').trim()
    items.push({
      title: title.length > 8 ? title.slice(0, 180) : 'SSBC national development update',
      url,
    })
  }
  return items
}

function deterministicReply(message: string) {
  const lower = message.toLowerCase()
  const text = lower.replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim()

  const math = lower.match(/(\d+(?:\.\d+)?)\s*([+\-*\/])\s*(\d+(?:\.\d+)?)\b/)
  if (math) {
    const a = Number(math[1])
    const b = Number(math[3])
    const op = math[2]
    const result = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : b === 0 ? 'undefined' : a / b
    return `${math[1]} ${op} ${math[3]} = ${result}`
  }

  if (/^(hi|hello|hey|maal|greetings?|good morning|good afternoon|good evening)\b/.test(text)) {
    return 'Maal! I am Gatwech Kueth, the Doma Community Guide. I can help with Doma history and culture, community pages, leaders, music, videos, news and general questions.'
  }
  if (/\b(help|what can you do|commands|options)\b/.test(text)) {
    return 'I can help with:\n\n• Doma history, lineage and community culture\n• Doma leaders and community news\n• Music, videos and photo galleries\n• Contributions and signing in\n• General questions\n\nAsk a specific question, such as "Tell me about Chie-Kueth" or "How do I contribute?"'
  }
  if (/contribut|submit.*(story|photo|content)|share.*(story|photo|content)/.test(text)) {
    return 'To contribute, open Contribute in the footer or visit /contribute. Choose a type, add a short title and accurate details, provide an optional contact, and confirm the sharing consent.'
  }
  if (/sign in|log in|login|account|password/.test(text)) {
    return 'You can sign in at /login using a Doma CMS account. If you do not have an account, ask an administrator to create or invite you through the Users workspace.'
  }
  if (/doma global youth|dgy|who.*dgy|formation.*dgy|when.*dgy/.test(text)) {
    return 'Doma Global Youth was officially formed on July 14, 2023. It brings together Doma youth across the world to promote unity, preserve Doma culture and heritage, support youth participation, resolve community divisions and contribute to social, economic and cultural development.'
  }
  if (/who (inhabit|live|reside)|residents? (of|in) ulang|inhabitants? (of|in) ulang/.test(text)) {
    return 'Ulang is mainly inhabited by Chie-Lang, a sub-clan of Gajiok of the Eastern Jikany Nuer. Major branches include Chie-Thior, Chie-Duong and Chiengkueth/Kon Bulbek, with further sections such as Cie-Lony, Cie-Ngon, Cie-Walok, Cie-Both, Cie-Korway, Cie-Guandong and Cie-Kueth.\n\nSource: Ulang County: A Reflection on its Historical Journey and Creation, Kor Chop Leek, February 29, 2024.'
  }
  if (/history (of|about) ulang|ulang (county )?history|when was ulang created|origin of ulang|creation of ulang/.test(text)) {
    return 'Ulang was established as a sub-district under Nasir District around the 1930s during the British colonial period. It became an independent county in 2005 under the Comprehensive Peace Agreement. Ulang Town is the county headquarters and the county is associated mainly with Chie-Lang of the Eastern Jikany Nuer.\n\nThe historical reflection identifies Duer Tut Duer as Ulang’s first commissioner.\n\nSource: Kor Chop Leek, Ulang County: A Reflection on its Historical Journey and Creation, February 29, 2024.'
  }
  if (/where is ulang|ulang (location|located|geograph)|ulang.*(border|boundar)|boundar.*ulang/.test(text)) {
    return 'Ulang County is in northeastern Upper Nile State along the Sobat River corridor. It borders Ethiopia to the east, Nasir/Luakpiny and Akoba in the wider network, Nyirol to the west and Baliet to the north. One reference gives coordinates near 8 degrees 39 minutes north and 32 degrees 43 minutes east.\n\nExact boundaries should be confirmed with current official and OCHA maps.'
  }
  if (/population (of|in) ulang|ulang population|census.*ulang|ulang.*census/.test(text)) {
    return 'The 2008 census is reported as giving Ulang County more than 80,000 residents. UNOCHA projection information cited in the historical paper estimates about 121,922 people in 2022. These are not confirmed 2026 population figures.'
  }
  if (/livelihood|cattle|fishing|farming|agriculture|toich|sorghum|maize|ulang.*residents?.*live|how.*ulang.*(people|resident)/.test(text)) {
    return 'Ulang residents traditionally combine cattle keeping, farming, fishing and local trade. Crops include sorghum, maize, groundnuts, okra, tomatoes, pumpkins and watermelons. Cattle support dowries, compensation and rituals. During dry-season toich movements, families take cattle toward riverside wetlands for water, grazing and fishing.'
  }
  if (/jikany migration|migration of jikany|wath ngook|wath yokah|latjor|nyaguec/.test(text)) {
    return 'The Jikany migration came from Western Jikany near Bentiu toward the Sobat and Pibor valleys in the eighteenth and nineteenth centuries. Latjor Dinyian is presented as a major leader and Nyaguec as a diviner associated with the migration. Wath-Ngook means the “Ford of Blue Heron,” a crossing name used by the migrants.\n\nThe account is drawn partly from oral tradition and Gabriel Giet Jal’s migration research.'
  }
  if (/how many.*payam.*ulang|payams?.*ulang|ulang.*payams?/.test(text)) {
    return 'Ulang County has eight Payams: 1. Doma, 2. Ying, 3. Barmach, 4. Nyangore, 5. Yomding, 6. Kuich, 7. Kurmuot 1, and 8. Kurmuot 2. Ulang Town is the county headquarters.'
  }
  if (/who (?:was|is) koon|what.*koon|koon.*found|koon.*ancestor/.test(text)) {
    return 'Koon was the son of Bulbek Jiok (Lang) and Kuol Yuel. He is remembered as a founding ancestral figure of the Doma community. In the working manuscript, Koon searches for his brother Yoal, finds him sheltering in a termite mound, and persuades him to return. Kueth Koon was Koon’s son; Chie-Kueth means the family or people of Kueth.'
  }
  if (/^.*\btell (?:me|us) about doma\b.*$/.test(text) ||
      (/^.*\bwhat is doma\b.*$/.test(text) && !/\b(payam|population|boundar|livelihood)\b/.test(text)) ||
      /^.*\babout (?:the )?doma community\b.*$/.test(text)) {
    return 'Doma is a community in Ulang County, Upper Nile State, South Sudan. It is known locally as Chie-Kueth - the family or people of Kueth - and is associated with the Eastern Jikany Nuer community near the Sobat River.\n\nThe community working history records the lineage of Kiir, Jiok, Bulbek Jiok (Lang), Koon and Kueth, and describes family disputes, migration, marriage customs, the white bangle, clan spiritual authority and the migration of Gaat-Bulbek and Gaat-Kena.\n\nDoma is also represented by Doma Global Youth, a diaspora and community organization officially formed on July 14, 2023 to unite youth, preserve heritage and support community development.\n\nExplore the complete community archive through History, Leadership, Music, Videos and Gallery.'
  }
  if (/commissioner|who.*first.*ulang|first.*ulang.*commission/.test(text)) {
    return 'The 2024 historical reflection by Kor Chop Leek identifies Duer Tut Duer as Ulang County’s first commissioner after Ulang became an independent county in 2005. It also mentions David B. Minydet, James Duer Chuol, Peter Chuol Biel Badeng and Gatkuoth Biem as later commissioners before the December 2013 crisis.'
  }
  if (/jikany migration|migration.*jikany|latjor.*migration|wath ngook|wath yokah/.test(text)) {
    return 'The Jikany migration followed several routes from the Western Jikany homeland near Bentiu toward the Sobat and Pibor valleys during the eighteenth and nineteenth centuries. Tradition associates the migration with population growth, flooding, land pressure and the leadership of Latjor Dinyian. Wath-Ngook, meaning "Ford of Blue Heron," is described as a crossing point. The account credits Gabriel Giet Jal and community oral sources.'
  }
  if (/chielang|chie-lang|chie lang|bulbek.*lineage|lineage.*bulbek/.test(text)) {
    return 'Chie-Lang, or Chie-Lang of Gajiok, traces its identity to Bulbek, known by the nickname Lang. Dung, Thior, Koon or Kon, Geah or Gey, Gaiker and Yoal are described as Bulbek’s sons. Kueth Kon Lang is grandfather of Chiengkueth in Doma, while Yoal’s descendants form Cie-Tetrel. These oral lineage details should be checked with elders and documentary sources before publication.'
  }
  if (/chief|chieftain|traditional leader|governance/.test(text)) {
    return 'Traditional Chie-Lang chieftaincy uses a publicly visible selection process where community members stand behind candidates and supporters are counted. Chief roles include Head-Chief, Paramount Chief, Executive Chief and Sub-Chief. Chiefs resolve marriage, family and communal disputes and maintain relations with neighbouring communities. Diew Gai Kuei is recorded as the first Head-Chief, with Moyong Chuol Pinyin as deputy.'
  }
  if (/hospital|healthcare|school|education|infrastructure|road|airstrip/.test(text)) {
    return 'Ulang development is constrained by limited infrastructure. Ulang Primary Healthcare Center is the county’s only secondary referral facility. Jioge Secondary School and eight concrete payam primary schools are recorded, alongside additional semi-structured and under-tree schools. Major challenges include poor roads, insecure river routes and a runway close to Ulang Town homes and Kopuot Primary School.'
  }
  if (/ocha.*map|ulang.*map|map.*ulang|county reference map|doma.*map|map.*doma/.test(text)) {
    return 'UN OCHA published the Ulang County reference map in March 2020, code SS-7109. It maps Ulang, Doma, Yomding, Nyangore, Ying, Kurmot/Kurmuot and nearby settlements, roads, rivers and administrative boundaries. Doma appears in the northern or north-western area near Lonydengyueel and Miau. The map is a reference product and explicitly says its boundaries and names do not imply official endorsement.'
  }
  if (/places?.*(doma|lonydeng|miau)|settlements?.*(doma|map)|lonydengyueel|miau/.test(text)) {
    return 'On the OCHA Ulang County map, the Doma/northern area includes Lonydengyueel and Miau, with surrounding names such as Akot, Yakwach, Nyangwath, Kwainchekthuan, Kulor, Wuga, Duma and Padwil. Doma is near Yomding, Nyangore, Baliet and Luakpiny/Nasir. Map spelling should be confirmed by local and official sources.'
  }
  if (/history|ancestor|lineage|koon|kueth|chie kueth|chie-kueth|bulbek|ulang/.test(text)) {
    return 'Doma is a community in Ulang County, Upper Nile State, South Sudan. Chie-Kueth means the family of Kueth. The working history begins with Kiir and Jiok, continues through Bulbek Jiok (Lang), Koon, Yoal and Kueth, and records migration and family traditions.\n\nIt includes Koon’s search for Yoal, the marriage bangle given to Yoal, the birth of Terel, the udder ceremony dispute, the conflict between Gaat-Bulbek and Gaat-Kena, and the later migration north through Jerwang, Yuolkot and Sulup.\n\nOpen History for the full manuscript. Details that remain uncertain are preserved rather than invented.'
  }
  if (/culture|tradition|custom|marriage|nuer/.test(text)) {
    return 'Doma community life is rooted in Nuer culture, including cattle traditions, elders’ guidance, marriage customs, music and community ceremonies. Community knowledge should be confirmed with elders and cited sources where possible.'
  }
  if (/doma.*(where|location|located)|where.*doma|location.*doma/.test(text)) {
    return 'Doma is in Ulang County, Upper Nile State, in the Republic of South Sudan. The community is associated with the Eastern Jikany Nuer section and the Sobat River area.'
  }
  if (/who (inhabit|live|reside)|residents? (of|in) ulang|inhabitants? (of|in) ulang/.test(text)) {
    return 'Ulang is mainly inhabited by Chie-Lang, a sub-clan of Gajiok of the Eastern Jikany Nuer. The PDF identifies Chie-Thior, Chie-Duong and Chiengkueth/Kon Bulbek as three major sections, with further branches including Cie-Lony, Cie-Ngon, Cie-Walok, Cie-Both, Cie-Korway, Cie-Guandong and Cie-Kueth.\n\nSource: Ulang County: A Reflection on its Historical Journey and Creation, Kor Chop Leek, February 29, 2024.'
  }
  if (/history (of|about) ulang|ulang (county )?history|when was ulang created|origin of ulang|creation of ulang/.test(text)) {
    return 'Ulang was established as a sub-district under Nasir District around the 1930s during the British colonial period. It became an independent county in 2005 under the Comprehensive Peace Agreement. Ulang Town is the county headquarters and the county is associated with Chie-Lang of the Eastern Jikany Nuer.\n\nThe historical reflection identifies Duer Tut Duer as Ulang’s first commissioner. Source: Kor Chop Leek, Ulang County: A Reflection on its Historical Journey and Creation, February 29, 2024.'
  }
  if (/where is ulang|ulang (location|located|geograph)|ulang.*(border|boundar)|boundar.*ulang/.test(text)) {
    return 'Ulang County is in northeastern Upper Nile State along the Sobat River corridor. It borders Ethiopia to the east, Nasir/Luakpiny and Akoba in the wider network, Nyirol to the west and Baliet to the north. One reference gives coordinates near 8 degrees 39 minutes north and 32 degrees 43 minutes east.\n\nExact boundaries should be confirmed with current official and OCHA maps.'
  }
  if (/population (of|in) ulang|ulang population|census.*ulang|ulung.*census/.test(text)) {
    return 'The 2008 census is reported as giving Ulang County more than 80,000 residents. UNOCHA projection information cited in the historical paper estimates about 121,922 people in 2022. These are not confirmed 2026 population figures.'
  }
  if (/livelihood|cattle|fishing|farming|agriculture|toich|sorghum|maize|ulang.*residents?.*live|how.*ulang.*(people|resident)/.test(text)) {
    return 'Ulang residents traditionally combine cattle keeping, farming, fishing and local trade. Crops include sorghum, maize, groundnuts, okra, tomatoes, pumpkins and watermelons. Cattle support dowries, compensation and rituals. During dry-season toich movements, families take cattle toward riverside wetlands for water, grazing and fishing.'
  }
  if (/school|health|hospital|clinic|education|road|airstrip|infrastructure/.test(text)) {
    return 'Ulang Primary Healthcare Center is described as the county’s only secondary referral facility, with support from UNKEA, Goal Ireland and MSF-Spain. Ulang Primary School and Jioge Secondary School are named, with eight concrete payam primary schools and about 52 primary-school locations, including semi-structured and under-tree teaching sites.\n\nTransport challenges include poor roads, river insecurity and limited air connectivity.'
  }
  if (/chief|chieftain|traditional leader|governance/.test(text)) {
    return 'The PDF describes Head-Chief, Paramount Chief, Executive Chief and Sub-Chief roles in Chie-Lang. Chiefs settle marriage and family disputes, theft, killing, compensation, communal conflict and revenge cases and maintain relations with neighboring communities.\n\nDiew Gai Kuei is identified as the first Head-Chief and Moyong Chuol Pinyin as deputy. Exact current succession lists should be confirmed with community and local government records.'
  }
  if (/jikany migration|migration of jikany|wath ngook|wath yokah|latjor|nyaguec/.test(text)) {
    return 'The Jikany migration came from Western Jikany near Bentiu toward the Sobat and Pibor valleys in the eighteenth and nineteenth centuries. Latjor Dinyian is presented as a major leader and Nyaguec as a diviner associated with the migration. Wath-Ngook means the “Ford of Blue Heron,” a crossing name used by the migrants.\n\nThe account is drawn partly from oral tradition and Gabriel Giet Jal’s migration research.'
  }
  if (/doma payam|first payam|sections? of doma|chie terel|chie kuoth|chie panjang|chie-panjang|chie kuoth/.test(text)) {
    return 'Doma Payam is one of the administrative areas of Ulang County in Upper Nile State, South Sudan. The Doma community remembers Doma as the county’s first Payam. Its three principal traditional sections are Chie-Terel, Chie-Kuoth and Chie-Panjang.'
  }
  if (/2008 census|population.*doma|doma.*population|doma.*19075|19,075/.test(text)) {
    return 'The 2008 Fifth Sudan Population and Housing Census recorded 19,075 people in Doma Payam: 11,160 male and 7,915 female, across 2,820 households. This is a historical census figure, not a confirmed current population.'
  }
  if (/boundar|doma.*boundar|boundar.*doma|neighbour.*doma|neighbors.*doma/.test(text)) {
    return 'Doma is associated with Nasir County, Nyirol County across the river in Jonglei State, and Baliet County. The precise boundaries should be confirmed through official maps and consultation with elders. Approximate coordinates cited by an administrative dataset are 8.975 degrees north and 32.642 degrees east.'
  }
  if (/ulang.*(history|admin|payam)|payams?.*ulang|first commissioner|duer tut/.test(text)) {
    return 'Ulang was formerly administered as a sub-district under Nasir District in the colonial period, with origins believed to date to approximately the 1930s. Before 2005 it was associated with Nasir County and became an independent county in 2005. Research identifies Duer Tut Duer as Ulang County’s first commissioner.'
  }
  if (/jikany migration|migration.*jikany|latjor.*migration|wath ngook|wath yokah/.test(text)) {
    return 'The Jikany migration followed several routes from the Western Jikany homeland near Bentiu toward the Sobat and Pibor valleys during the eighteenth and nineteenth centuries. Tradition associates the migration with population growth, flooding, land pressure and the leadership of Latjor Dinyian. Wath-Ngook, meaning “Ford of Blue Heron,” is described as a crossing point. The account credits Gabriel Giet Jal and community oral sources.'
  }
  if (/chielang|chie-lang|chie lang|bulbek.*lineage|lineage.*bulbek/.test(text)) {
    return 'Chie-Lang, or Chie-Lang of Gajiok, traces its identity to Bulbek, known by the nickname Lang. Dung, Thior, Koon or Kon, Geah or Gey, Gaiker and Yoal are described as Bulbek’s sons. Kueth Kon Lang is grandfather of Chiengkueth in Doma, while Yoal’s descendants form Cie-Tetrel. These oral lineage details should be checked with elders and documentary sources before publication.'
  }
  if (/chief|chieftain|traditional leader|governance/.test(text)) {
    return 'Traditional Chie-Lang chieftaincy uses a publicly visible selection process where community members stand behind candidates and supporters are counted. Chief roles include Head-Chief, Paramount Chief, Executive Chief and Sub-Chief. Chiefs resolve marriage, family and communal disputes and maintain relations with neighboring communities. Diew Gai Kuei is recorded as the first Head-Chief, with Moyong Chuol Pinyin as deputy.'
  }
  if (/hospital|healthcare|school|education|infrastructure|road|airstrip/.test(text)) {
    return 'Ulang development is constrained by limited infrastructure. Ulang Primary Healthcare Center is the county’s only secondary referral facility. Jioge Secondary School and eight concrete payam primary schools are recorded, alongside additional semi-structured and under-tree schools. Major challenges include poor roads, insecure river routes and a runway close to Ulang Town homes and Kopuot Primary School.'
  }
  if (/election commission|national elections commission|nec\.gov\.ss|election.*south sudan|south sudan.*election/.test(text)) {
    return 'The Republic of South Sudan National Elections Commission provides official election and electoral information. Source: https://nec.gov.ss/en'
  }
  if (/livelihood|agriculture|fishing|livestock|sorghum|maize|sobat/.test(text)) {
    return 'Doma is in the Sobat River basin. Traditional livelihoods include cattle keeping, agriculture, fishing and gathering natural resources. Maize and sorghum are cultivated in the wider Ulang area. Flooding, wetlands, drought and seasonal movement influence food security and local livelihoods.'
  }
  if (/doma.*flag|flag.*doma|emblem.*doma/.test(text)) {
    return 'The official Doma community flag description should come from the community’s confirmed publication or elders. I should not invent meanings for its colors, honey-badger emblem or stars. You can submit a verified flag description through Contribute so it can be added to the archive.'
  }
  if (/white bangle|bangle/.test(text)) {
    return "In the working Doma manuscript, the white bangle represents a father's permission for his son to seek a wife. Nhial Dar gave his bangle to his uncle Yoal, allowing Yoal to marry Kuol Yor. Yoal and Kuol Yor became the parents of Terel and Kumdum."
  }
  if (/terel|yoal/.test(text)) {
    return 'Yoal Bulbek married Kuol Yor, and their sons included Terel and Kumdum. Terel’s name recalls Yoal’s shelter in a termite mound, where Koon found him: the Nuer explanation is Tet (“dig”) and Rel (“termite mound”).'
  }
  if (/koon|kueth/.test(text)) {
    return 'Koon was the son of Bulbek Jiok (Lang) and Kuol Yuel. He is remembered as a founding ancestral figure of the Doma community and in the manuscript searches for his brother Yoal. Kueth Koon, son of Koon, married Nyeduoth Jach; Chie-Kueth means the family or people of Kueth.'
  }
  if (/leader|leadership/.test(text)) {
    return 'The Doma leadership directory is available in the Leaders section. It shows community leadership records currently published in the CMS.'
  }
  if (/music|audio|song/.test(text)) {
    return 'Community music and audio are available in the Music section. Published tracks come from the CMS media archive.'
  }
  if (/video/.test(text)) {
    return 'Published community videos are available in the Videos section.'
  }
  if (!/\bphotosynthesis\b/.test(text) && /\b(photo|gallery|album|picture)\b/.test(text)) {
    return 'The photo archive is available in the Gallery section. Albums and images are published through the CMS.'
  }
  if (/news|event/.test(text)) {
    return 'Community news is available in the News section, and upcoming or recent activities appear in Events.'
  }
  if (/thank|thanks/.test(text)) {
    return 'You are welcome. If you need more, ask me about Doma history, culture, the platform or community contributions.'
  }
  if (/^bye|goodbye|see you/.test(text)) {
    return 'Goodbye. I am always here when you want to ask about Doma or use the community platform.'
  }
  return null
}

async function askGroq(message: string) {
  const key = process.env.GROQ_API_KEY
  if (!key) return null

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-20b',
      messages: [
        {
          role: 'system',
          content: 'You are Gatwech Kueth, a helpful Doma community guide. Answer accurately, be concise, and clearly say when information is uncertain. Do not invent genealogy or community facts.',
        },
        { role: 'user', content: message },
      ],
      max_tokens: 500,
      temperature: 0.7,
    }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) return null
  const result = await response.json()
  return result?.choices?.[0]?.message?.content?.trim() || null
}

async function askGroqGeneral(message: string) {
  const key = process.env.GROQ_API_KEY
  if (!key) return null
  return askGroq(message)
}

async function askOpenAI(message: string) {
  const key = process.env.OPENAI_API_KEY
  if (!key) return null

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are Gatwech Kueth, a global knowledge assistant and Doma community guide. Answer deeply and accurately. Do not invent Doma genealogy or oral history; clearly flag uncertainty.',
        },
        { role: 'user', content: message },
      ],
      max_tokens: 700,
      temperature: 0.75,
    }),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) return null
  const result = await response.json()
  return result?.choices?.[0]?.message?.content?.trim() || null
}

async function askOpenRouter(message: string) {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) return null

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',
      'X-Title': 'Gatwech Kueth',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-3.1-8b-instruct:free',
      messages: [
        { role: 'system', content: 'You are Gatwech Kueth, a factual and helpful Doma community guide. Be concise, accurate, and transparent about uncertainty.' },
        { role: 'user', content: message },
      ],
      max_tokens: 700,
      temperature: 0.75,
    }),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) return null
  const result = await response.json()
  return result?.choices?.[0]?.message?.content?.trim() || null
}

async function askGemini(message: string) {
  const key = process.env.GEMINI_API_KEY
  if (!key) return null

  for (const model of ['gemini-2.0-flash', 'gemini-2.0-flash-lite']) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: 'You are Gatwech Kueth, a global knowledge assistant and Doma community guide. Answer deeply and accurately. Do not invent Doma genealogy or oral history; clearly flag uncertainty.' }],
            },
            contents: [{ role: 'user', parts: [{ text: message }] }],
            generationConfig: { maxOutputTokens: 700, temperature: 0.75 },
          }),
          signal: AbortSignal.timeout(15000),
        },
      )
      if (!response.ok) continue
      const result = await response.json()
      const reply = result?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('').trim()
      if (reply) return reply
    } catch {
      continue
    }
  }
  return null
}

async function askGlobalAI(message: string) {
  return (
    await askGemini(message) ||
    await askGroqGeneral(message) ||
    await askOpenRouter(message) ||
    await askOpenAI(message)
  )
}

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const cleanMessage = message.trim()
    const normalized = cleanMessage.toLowerCase()

    if (/\b(payams?|payam|sub-?divisions?|administrative breakdown)\b/i.test(normalized) &&
        /\b(ulang|county)\b/i.test(normalized)) {
      return NextResponse.json({
        reply: 'Ulang County has eight Payams:\n\n1. Doma\n2. Ying\n3. Barmach\n4. Nyangore\n5. Yomding\n6. Kuich\n7. Kurmuot 1\n8. Kurmuot 2\n\nUlang Town is the county headquarters, overlooking the Sobat River. Payam names and boundaries should be checked against the latest official government or humanitarian administrative records.',
      })
    }

    if (/\b(across the news|what is new today|latest news|today('?s)? news|breaking news|current (?:news|development|updates?)|new today|news today)\b/i.test(normalized)) {
      try {
        const ssbc = await getSsbcDevelopmentNews(3)
        const nec = await getLatestNecNews(2)
        const sections: string[] = []
        if (ssbc.length) {
          sections.push(
            'SSBC development updates:\n\n' +
            ssbc.map((item, index) => `${index + 1}. ${item.title}\n${item.url}`).join('\n\n'),
          )
        }
        if (nec.length) {
          sections.push(
            'NEC election updates:\n\n' +
            nec.map((item, index) => `${index + 1}. ${item.title}\n${item.url}`).join('\n\n'),
          )
        }
        if (sections.length) {
          return NextResponse.json({
            reply:
              'Latest verified public updates:\n\n' +
              sections.join('\n\n────────────────\n\n') +
              '\n\nOfficial sources:\n• SSBC: https://www.ssbc.gov.ss/\n• Office of the President: https://www.op.gov.ss/\n• NEC: https://nec.gov.ss/en',
          })
        }
      } catch (error) {
        console.warn('[Live news] Fetch failed.', error)
      }
      return NextResponse.json({
        reply: 'I could not reach the official live news sites right now. Check SSBC, the Office of the President and NEC directly:\n• https://www.ssbc.gov.ss/\n• https://www.op.gov.ss/\n• https://nec.gov.ss/en',
      })
    }

    if (/\b(ssbc|south sudan broadcast|national development|latest (?:south sudan )?development|presidency|office of the president|upper nile governor|mictps|splm secretary|james koang chuol)\b/i.test(normalized)) {
      if (/source|sources|website|channel|facebook|youtube|where can/i.test(normalized)) {
        return NextResponse.json({
          reply: 'Official South Sudan development sources:\n\n' +
            DEVELOPMENT_SOURCES.map((source) => `• ${source.name}: ${source.url}`).join('\n'),
        })
      }
      try {
        const items = await getSsbcDevelopmentNews(5)
        if (items.length) {
          return NextResponse.json({
            reply: 'Latest South Sudan development news from SSBC:\n\n' +
              items.map((item, index) => `${index + 1}. ${item.title}\n${item.url}`).join('\n\n') +
              `\n\nSource: ${SSBC_URL}`,
          })
        }
      } catch (error) {
        console.warn('[SSBC development news] Fetch failed.', error)
      }
      return NextResponse.json({
        reply: 'I could not reach the latest SSBC feed right now. Official SSBC site: ' + SSBC_URL,
      })
    }

    if (/\b(nec|national elections commission|election commission|election news|latest (?:election )?(?:news|announcement|notice)|official (?:news|announcement|notice)|public notice)\b/i.test(normalized)) {
      try {
        const asksAnnouncements = /\b(announcement|announcements|public notice|notices|official notice)\b/i.test(normalized)
        const items = asksAnnouncements
          ? await getLatestNecAnnouncements(3)
          : await getLatestNecNews(3)
        if (items.length) {
          const reply =
            (asksAnnouncements ? 'Latest official NEC announcements:\n\n' : 'Official NEC latest news:\n\n') +
            items.map((item, index) =>
              `${index + 1}. ${item.title}${item.summary ? '\n' + item.summary.slice(0, 220) : ''}\n${item.url}`,
            ).join('\n\n') +
            `\n\nSource: ${asksAnnouncements ? `${NEC_URL}/announcements` : `${NEC_URL}/media/news`}`
          return NextResponse.json({ reply })
        }
      } catch (error) {
        console.warn('[NEC live news] Fetch failed.', error)
      }
      return NextResponse.json({
        reply: `I could not reach the National Elections Commission website right now. Please check ${NEC_URL} directly.`,
      })
    }

    if (
      /(?:this|the)\s+(?:page|website|platform)|what is this (?:page|website|platform)|about this (?:page|website|platform)/.test(normalized)
    ) {
      return NextResponse.json({
        reply: 'This is the Doma Community Platform - a community-managed digital archive for Chie-Kueth and Doma people in Ulang County, Upper Nile State, South Sudan.\n\nYou can explore history, leaders, music, videos, photo galleries, news and events. You can also contribute accurate community material for review or sign in to access the community workspace.',
      })
    }

    const conversational = deterministicReply(cleanMessage)
    if (conversational) {
      return NextResponse.json({ reply: conversational })
    }

    try {
      const aiReply = await askGlobalAI(cleanMessage)
      if (aiReply) return NextResponse.json({ reply: aiReply })
    } catch {
      // Fall through to the CMS archive when the external provider is unavailable.
    }

    const q = encodeURIComponent(cleanMessage)
    const headers: HeadersInit = { 'Content-Type': 'application/json' }
    if (CMS_API_TOKEN) headers['Authorization'] = `Bearer ${CMS_API_TOKEN}`

    const res = await fetch(`${CMS_URL}/api/search?q=${q}&pageSize=1`, {
      headers,
      next: { revalidate: 0 },
    })

    if (!res.ok) throw new Error(`CMS search failed: ${res.status}`)

    const data = await res.json()
    const result = data?.data?.[0]

    if (!result) {
      return NextResponse.json({
        reply: `I could not find a matching archive item for "${message.trim()}". Try asking about Doma history, Chie-Kueth, leaders, music, videos, galleries, news or events. You can also submit verified information through Contribute.`,
      })
    }

    const { title, summary, slug, type } = result
    const section = type === 'story' ? 'history' : `${type}s`
    const link = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/${section}/${slug}`

    const reply = `Here is what I found:\n\n*${title}*\n${summary ? summary.substring(0, 200) + '…' : ''}\n\n🔗 ${link}\n\n— Gatwech Kueth`

    return NextResponse.json({ reply })
  } catch (err) {
    console.error('[BotChat API]', err)
    return NextResponse.json(
      { reply: 'I could not reach my knowledge base right now. Please try again shortly.' },
      { status: 500 }
    )
  }
}
