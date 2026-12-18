'use strict'

/**
 * general-knowledge.js
 * Rich, detailed local answers for common general questions about
 * Nuer, Dinka, South Sudan, East Africa, and world topics.
 * This runs when both AI providers are unavailable.
 */

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

const KB = [

  // ── Nuer ──────────────────────────────────────────────────────────────────
  {
    match: /\b(nuer|jieng|jikany|eastern jikany|lou nuer|bul nuer)\b/i,
    answer: () =>
      `*The Nuer People — A Deep Overview*\n\n` +
      `The Nuer (also called the *Naath* in their own language) are one of the largest ethnic groups in South Sudan, numbering over 2 million people. They are part of the *Nilotic* family of peoples, sharing ancestry with the Dinka, Shilluk, Luo, and others who have lived along the Nile River system for thousands of years.\n\n` +
      `*Territory*\nThe Nuer traditionally inhabit the vast floodplains and grasslands of *Upper Nile State* and *Jonglei State* in South Sudan, stretching east into the *Gambella Region of Ethiopia* (the Anuak-Nuer border area). The *Sobat River*, *Baro River*, and tributaries of the White Nile define much of their homeland. The *Eastern Jikany* — the section that includes the Doma community — live along the Sobat River toward the Ethiopian border.\n\n` +
      `*Social Structure*\nNuer society is organised around *lineage clans* (cieng) and an *age-grade system*. Boys undergo the gaar (initiation scarification — six horizontal lines cut on the forehead) marking their transition to manhood. Each man belongs to a lineage that traces back to a common ancestor. The Nuer have no traditional chiefs in the centralised sense — authority comes through *leopard-skin priests* who mediate disputes, and *earth priests* (Gwan Muot) who hold spiritual authority for a clan.\n\n` +
      `*Cattle Culture*\nCattle are the centre of Nuer life — used for bridewealth, sacrifice, food, and social identity. A man is often identified by the colour of his favourite ox. Nuer names frequently reflect cattle colours and patterns. The classic ethnography *The Nuer* (1940) by British anthropologist *E.E. Evans-Pritchard* documented this society in remarkable detail and remains a foundational text in anthropology.\n\n` +
      `*Religion and Prophets*\nThe Nuer believe in *Kwoth* — a supreme spirit or God — along with ancestral spirits. The 19th and 20th centuries saw the rise of powerful Nuer prophets. The most famous was *Ngundeng Bong* (c.1830–1906), who built a great earthen pyramid (*Deng*) and was believed to channel divine power. His son *Guek Ngundeng* continued his legacy. These prophets played a major role in Nuer resistance to colonial rule and later civil wars.\n\n` +
      `*History and Conflicts*\nThe Nuer expanded significantly from the 17th to 19th centuries, often in conflict with the *Dinka* to the west and south. The *Nuer-Dinka conflict* is one of the most documented inter-ethnic conflicts in East African history — rooted in competition over cattle and land. During South Sudan's civil wars (1983–2005 and 2013–2018), the Nuer and Dinka were often on opposing sides, causing immense suffering.\n\n` +
      `*Today*\nThe Nuer diaspora spans the globe — large communities exist in the United States (especially Minnesota, Nebraska, and Iowa), Australia, Canada, and across Europe. The *Doma community* (Chie-Kueth) is part of the Eastern Jikany Nuer section.\n\n` +
      `— Gatwech Kueth`,
  },

  // ── Dinka ─────────────────────────────────────────────────────────────────
  {
    match: /\b(dinka|jieng|dinka tribe|dinka people|dinka history)\b/i,
    answer: () =>
      `*The Dinka People — A Deep Overview*\n\n` +
      `The *Dinka* (who call themselves *Jieng*) are the largest ethnic group in South Sudan, estimated at 4–5 million people — roughly 35% of the country's population. Like the Nuer, they are a *Nilotic* people with a cattle-centred culture and deep roots along the Nile river system.\n\n` +
      `*Territory*\nThe Dinka inhabit a vast crescent-shaped region across *Bahr el Ghazal*, *Jonglei*, *Upper Nile*, and parts of *Unity State*. They live on both sides of the White Nile and its tributaries, in seasonally flooded grasslands called the *sudd* — one of the world's largest wetlands.\n\n` +
      `*Social Structure*\nDinka society is organised around *clans* (wut) linked by descent from a common male ancestor. Each clan has a *spear-master* (beny bith) — a priestly figure who performs sacrifices and mediates disputes. Unlike many African societies with centralised kingdoms, traditional Dinka governance is decentralised, with authority held by elders, spear-masters, and war leaders.\n\n` +
      `*Cattle Culture*\nCattle are as central to the Dinka as to the Nuer. A man's status, bridewealth, and spiritual life all revolve around cattle. Dinka men compose elaborate *cattle songs* (thiau) in honour of their favourite ox, and young men take ox-names. The Dinka practice *transhumance* — moving with cattle between dry-season and wet-season grazing areas.\n\n` +
      `*Religion*\nThe Dinka believe in *Nhialic* — the supreme God associated with the sky, rain, and life. Ancestor spirits (jok) also play an important role. Spear-masters serve as intermediaries between the living and the divine. Traditionally, when a spear-master was near death, he was buried alive — a practice that ended in the 20th century.\n\n` +
      `*The Nuer-Dinka Relationship*\nThe Dinka and Nuer share deep historical and cultural connections — both Nilotic, both cattle-herding, both practising similar initiation rites. Yet they have been rivals for centuries over cattle and land. During South Sudan's civil wars, political divisions often fell along Dinka-Nuer lines, with devastating consequences. Peace efforts and intermarriage between the communities are part of the ongoing story.\n\n` +
      `*Notable Figures*\n• *John Garang de Mabior* — Dinka leader of the SPLM/A, the liberation movement that led South Sudan to independence\n• *Salva Kiir Mayardit* — first president of South Sudan, Dinka from Warrap State\n• *Manute Bol* — legendary NBA player (7'7") from the Dinka people\n\n` +
      `*Today*\nThe Dinka diaspora is large and global. Relations with the Nuer community — including Doma — remain complex, with efforts toward reconciliation ongoing.\n\n` +
      `— Gatwech Kueth`,
  },

  // ── South Sudan — removed, Gemini handles this with real depth ──────────────

  // ── Eastern Jikany ────────────────────────────────────────────────────────
  {
    match: /\b(eastern jikany|jikany nuer|jikany)\b/i,
    answer: () =>
      `*The Eastern Jikany Nuer*\n\n` +
      `The *Eastern Jikany* are one of the major sections of the Nuer people. They live in the *northeastern corner of South Sudan* and across the border into the *Gambella Region of Ethiopia*, primarily along the *Sobat River* and its tributaries — the Baro, Pibor, and Akobo rivers.\n\n` +
      `*Major Sections*\nThe Eastern Jikany include several sub-sections:\n• *Gaawar Nuer* — upper Sobat area\n• *Lou Nuer* — Pibor and Akobo areas\n• *Jikany Nuer* — along the Sobat toward Ethiopia\n  - *Eastern Jikany*: further east into Ethiopia\n  - *Western Jikany*: toward Upper Nile\n\n` +
      `*The Great Migration*\nThe Nuer expanded dramatically from the 17th to 19th centuries, pushing east and south from their original homeland. The Eastern Jikany migration from *Bentiu* — during the time of the great prophet *Latjor Diyian* and his powerful wife *Nyeguech* — is recorded in Doma community history. This brought Kueth Bulbek's lineage to the Sobat area, eventually establishing the community of Doma in *Ulang County*.\n\n` +
      `*Ulang County*\nUlang is in *Upper Nile State*. It sits along the Sobat River and has been a flashpoint during both civil wars due to its strategic location near the Ethiopian border. The *Doma community* (Chie-Kueth) is rooted in this area.\n\n` +
      `*Culture*\nThe Eastern Jikany share the core Nuer culture — cattle-herding, age-grade initiation, lineage-based social organisation, and belief in Kwoth. They have been both traders and fighters with the neighbouring *Anuak* people of Ethiopia and the *Murle* of Jonglei.\n\n` +
      `— Gatwech Kueth`,
  },

  // ── Africa / Nilotic — removed, Gemini handles these with real depth ────────

]

function generalKnowledgeReply(query) {
  const q = query.toLowerCase()
  for (const entry of KB) {
    if (entry.match.test(q)) {
      return entry.answer()
    }
  }
  return null
}

module.exports = { generalKnowledgeReply }
