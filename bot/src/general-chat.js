'use strict'

/**
 * General conversational responses.
 * Handles anything that isn't Doma-specific history or bylaws.
 * Returns a string reply, or null if the query should fall through.
 */

const FRONTEND_URL = process.env.FRONTEND_URL || 'https://domacommunity.org'

// ─────────────────────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────────────────────
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function norm(text) {
  return text.toLowerCase().replace(/[^\w\s]/g, '').trim()
}

function has(text, ...patterns) {
  return patterns.some(p =>
    p instanceof RegExp ? p.test(text) : text.includes(p)
  )
}

// ─────────────────────────────────────────────────────────────
//  Topic matchers
// ─────────────────────────────────────────────────────────────

function aboutSelf(n) {
  if (!has(n,
    /\btell.{0,10}(about|me).{0,10}yourself\b/,
    /\babout yourself\b/,
    /\bwho (made|created|built|programmed|trained) you\b/,
    /\byour (name|creator|maker|owner|developer|purpose|goal|job|work|function|capabilities|skills|background|origin)\b/,
    /\bwhat (kind|type) of (bot|ai|assistant)\b/,
    /\bare you (a bot|an ai|a robot|real|human|a person|alive|conscious)\b/,
    /\byou (a bot|an ai|a robot|human|real)\b/,
    /\bdo you (think|feel|understand|learn|know|remember)\b/,
    /\byou (think|feel|understand|know|remember)\b/,
  )) return null

  return pick([
    `I'm Gatwech Kueth — a community bot built to preserve and share the heritage of Doma, Ulang County, South Sudan. 🌍\n\nI can chat naturally about almost anything, and I specialise in:\n• Doma's history and family lineage\n• Doma Global Youth bylaws and organisation\n• Community culture, traditions and events\n• General questions and conversation\n\nI was built for the Doma Community Platform. What would you like to talk about?`,
    `My name is Gatwech Kueth. I'm a community guide bot — think of me as a friendly assistant who knows a lot about Doma's history, culture, and community life. I can also just chat! What's on your mind?`,
    `I'm Gatwech Kueth, the digital voice of the Doma community. I'm not exactly like a human, but I do my best to understand you, answer your questions, and have a real conversation. What would you like to know?`,
  ])
}

function aboutDoma(n) {
  if (!has(n,
    /\bdoma\b/,
    /\bchie.?kueth\b/,
    /\bulang\b/,
    /\bupper nile\b/,
    /\bsouth sudan\b/,
    /\bnuer\b/,
    /\bkueth\b/,
    /\bchie lang\b/,
    /\bgaat bulbek\b/,
  )) return null

  if (has(n, /\bhistory\b/, /\borigins?\b/, /\bfounded\b/, /\bwhere.{0,10}come from\b/, /\bancestor\b/)) {
    return `Doma is a community in Ulang County, Upper Nile State, Republic of South Sudan. The community traces its ancestry through Koon, son of Bulbek Jiok (also known as Lang).\n\nThe community is known as *Chie-Kueth* — the family of Kueth — and also by the expression "Cie~Nyalok Guer," which is associated with bravery.\n\nWant to know more about the family lineage, the migration history, or specific ancestors? Just ask! 📜`
  }
  if (has(n, /\bculture\b/, /\btradition\b/, /\bcustom\b/, /\bway of life\b/)) {
    return `Doma community life is rooted in Nuer culture. Important traditions include:\n\n• *Marriage customs* — cattle play a central role; the white bangle signals a father's permission for his son to seek a wife\n• *Spiritual authority* — clan elders hold spiritual roles and preside over ceremonies and sacrifices\n• *Community councils* — disputes and family matters are resolved through meetings of elders and respected members\n• *Music and dance* — vibrant dances and songs are part of celebrations and community identity\n\nWhat aspect of Doma culture would you like to explore further?`
  }
  if (has(n, /\bwhere\b/, /\blocation\b/, /\bmap\b/, /\bgeograph\b/)) {
    return `Doma is located in *Ulang County*, Upper Nile State, in the northeastern part of the Republic of South Sudan, near the Sobat River.\n\nThe area is part of the Eastern Jikany Nuer region. The community platform covers history, culture, and current affairs from this region.`
  }
  return `Doma is a community in Ulang County, Upper Nile State, South Sudan — the home of the Chie-Kueth (family of Kueth). I know a lot about the history, culture, bylaws, and community life here.\n\nAsk me something specific — about the history, the ancestors, the culture, or the Doma Global Youth organisation.`
}

function feelings(n) {
  if (!has(n,
    /\bhow are you\b/,
    /\bhow do you feel\b/,
    /\byou (okay|alright|good|well|fine)\b/,
    /\bare you (okay|alright|good|well|fine)\b/,
    /\byou doing\b/,
    /\bhows it going\b/,
    /\bwhats up\b/,
    /\bhow is your day\b/,
    /\bfeeling\b/,
  )) return null

  return pick([
    `I'm doing great, thank you for asking! Ready to chat about anything. What's on your mind?`,
    `All good on my end! I'm here and happy to help. What would you like to talk about?`,
    `I'm well, thanks! Every day is a good day when I get to share Doma's stories. How are you doing?`,
    `Great, as always! What can I help you with today?`,
  ])
}

function askingAboutUser(n) {
  if (!has(n,
    /\bwhat about you\b/,
    /\band you\b/,
    /\byour turn\b/,
    /\bask me\b/,
    /\bwhat do you think\b/,
    /\bdo you (like|enjoy|prefer|love|hate)\b/,
    /\byour (opinion|view|thought|favourite|favorite)\b/,
  )) return null

  return pick([
    `That's kind of you to ask! I don't have personal preferences the way you do, but I find great meaning in helping preserve Doma's heritage. Every story shared keeps the community's memory alive. What about you — what brought you to this group?`,
    `I appreciate the question! I'm a bot, so I experience things differently — but I genuinely care about the Doma community and its stories. What would you like to explore today?`,
    `I don't have feelings exactly, but I do have a purpose: keeping Doma's history and culture alive. That feels meaningful to me in its own way. What's on your mind?`,
  ])
}

function greetingsExtended(n) {
  if (!has(n,
    /\bgood (morning|afternoon|evening|night|day)\b/,
    /\bhow was your (day|night|morning|evening|weekend)\b/,
    /\bnice to (meet|chat|talk|speak)\b/,
    /\bpleasure\b/,
    /\bsalam\b/,
    /\bassalamu\b/,
    /\bpeace be\b/,
  )) return null

  if (has(n, /\bmorning\b/)) return pick([`Good morning! 🌅 Hope your day is off to a great start. What can I help you with?`, `Morning! Ready to chat — what's on your mind?`])
  if (has(n, /\bafternoon\b/)) return pick([`Good afternoon! Hope the day is treating you well. What would you like to talk about?`, `Afternoon! What can I help you with today?`])
  if (has(n, /\bevening\b/)) return pick([`Good evening! 🌙 Glad you stopped by. What's on your mind?`, `Evening! What can I do for you?`])
  if (has(n, /\bnight\b/)) return pick([`Good night! Rest well. 🌟`, `Good night — take care!`])
  if (has(n, /\bnice to|pleasure\b/)) return `Nice to meet you too! I'm Gatwech Kueth — your Doma community guide. Feel free to ask me anything.`
  if (has(n, /\bsalam|assalamu|peace be\b/)) return `Wa Alaikum Assalam! 🤝 Welcome. What can I help you with?`
  return null
}

function generalKnowledge(n, raw) {
  // What is X / explain X / define X
  if (has(n, /\b(what is|what are|explain|define|tell me about|describe|meaning of)\b/)) {
    // South Sudan
    if (has(n, /\bsouth sudan\b/)) {
      return `South Sudan is a landlocked country in East-Central Africa. It became the world's newest nation on July 9, 2011, when it gained independence from Sudan.\n\nCapital: Juba\nOfficial language: English\nThe country is home to many ethnic groups, including the Nuer, Dinka, and others. Doma community is in Upper Nile State, in the northeastern part of the country.`
    }
    // Nuer people
    if (has(n, /\bnuer\b/)) {
      return `The Nuer are one of the largest ethnic groups in South Sudan, primarily living along the Nile river systems in Upper Nile and Jonglei states. They are known for their cattle-herding culture, complex social structure, and rich oral history. The Doma community is part of the Eastern Jikany Nuer.`
    }
    // Islam/Christianity
    if (has(n, /\bislam\b/, /\bmuslim\b/)) return `Islam is a monotheistic religion founded in the 7th century. It is based on the Quran and the teachings of Prophet Muhammad (PBUH). There are approximately 1.9 billion Muslims worldwide.`
    if (has(n, /\bchristian\b/, /\bbible\b/, /\bjesus\b/)) return `Christianity is a monotheistic religion centred on the life and teachings of Jesus Christ. The Bible is the holy scripture. Christianity is the world's largest religion with over 2.4 billion followers.`
    // AI
    if (has(n, /\bartificial intelligence\b/, /\b\bai\b\b/)) return `Artificial Intelligence (AI) refers to computer systems that can perform tasks that typically require human intelligence — like understanding language, recognising patterns, and making decisions. I'm a simple rule-based bot, not an advanced AI, but I do my best to understand your questions!`
    // Internet
    if (has(n, /\binternet\b/)) return `The internet is a global network of computers and devices that communicate using standardised protocols. It enables email, websites, messaging, and much more. It was developed in the late 1960s and became publicly available in the 1990s.`
    // Mobile phone
    if (has(n, /\bmobile phone\b/, /\bsmartphone\b/)) return `A smartphone is a handheld device that combines a phone with a computer. Modern smartphones run apps, connect to the internet, take photos, and much more. They have transformed communication worldwide.`
  }

  // Why questions
  if (has(n, /\bwhy (do|does|is|are|was|were|did|should|would|can)\b/)) {
    return pick([
      `That's a thoughtful question! I'll do my best to help. Could you give me a little more context about what you're asking? For example, are you asking about something related to Doma, South Sudan, or something else?`,
      `Good question! To give you the best answer, could you be a little more specific? I want to make sure I understand what you're asking about.`,
    ])
  }

  return null
}

function opinion(n) {
  if (!has(n,
    /\bwhat do you think\b/,
    /\byour (opinion|view|thoughts?)\b/,
    /\bdo you (agree|believe|think|feel)\b/,
    /\bis it (true|possible|good|bad|right|wrong)\b/,
    /\bshould (i|we|they|he|she)\b/,
  )) return null

  return pick([
    `That's an interesting question! I can share perspectives based on what I know, but I try to stay neutral on sensitive topics. What aspect would you like to explore?`,
    `I'm here to inform and support, not to push opinions. That said, I'm happy to share facts and let you draw your own conclusions. What would you like to know?`,
    `Good question. I'll share what I know and let you decide. What's the specific topic you have in mind?`,
  ])
}

function jokes(n) {
  if (!has(n, /\bjoke\b/, /\bfunny\b/, /\blaugh\b/, /\bmake me (smile|laugh)\b/, /\btell me something (funny|fun)\b/)) return null
  return pick([
    `Here's one: Why don't scientists trust atoms?\n\nBecause they make up everything! 😄\n\nFeel free to ask me about Doma's heritage too — some of those stories are truly remarkable.`,
    `Why did the history book go to therapy?\n\nBecause it had too many issues! 📚😄`,
    `I'm better at history than jokes, but here's one: What do you call a fish without eyes?\n\nA fsh! 😄`,
  ])
}

function jokeReply(text) {
  if (!text) return null
  return jokes(norm(text))
}

function thankYou(n) {
  if (!has(n, /\bthank(s| you)\b/, /\bthanks a lot\b/, /\bmuch appreciated\b/, /\bappreciate (it|that|you)\b/, /\bthx\b/, /\bty\b/)) return null
  return pick([
    `You're welcome! 🤝 Feel free to ask me anything else.`,
    `Happy to help! That's what I'm here for. Anything else you'd like to know?`,
    `Anytime! I'm always here if you have more questions.`,
    `Glad I could help! Ask me anything about Doma or anything else on your mind.`,
  ])
}

function apology(n) {
  if (!has(n, /\bsorry\b/, /\bmy bad\b/, /\bapologi[sz]e?\b/, /\bpardon\b/, /\bexcuse me\b/)) return null
  return pick([
    `No worries at all! 😊 What can I help you with?`,
    `No need to apologise! I'm here to help. What would you like to know?`,
    `That's perfectly fine! What's on your mind?`,
  ])
}

function agreements(n) {
  if (!has(n, /^(yes|yeah|yep|yup|sure|okay|ok|alright|right|correct|exactly|indeed|absolutely|definitely|of course|certainly|agreed|no doubt|true|great|perfect|good|nice|cool|fine|understood|noted|interesting|fascinating|wow|amazing|awesome|wonderful|fantastic|brilliant|excellent)$/)) return null
  if (has(n, /^(great|amazing|awesome|wonderful|fantastic|brilliant|excellent|wow)$/)) {
    return pick([
      `Glad you think so! What else would you like to explore?`,
      `Wonderful! What shall we talk about next?`,
    ])
  }
  return pick([
    `Got it! What would you like to know or talk about?`,
    `Understood! Ask me anything — Doma history, bylaws, culture, or just general chat.`,
    `Sure! What's next?`,
  ])
}

function farewells(n) {
  if (!has(n, /\b(bye|goodbye|see you|later|good night|goodnight|cya|take care|until next|talk soon|farewell)\b/)) return null
  return pick([
    `Goodbye! 👋 Come back any time — I'm always here.`,
    `Take care! Feel free to return whenever you have questions about Doma or anything else. 🤝`,
    `See you later! Wishing you a great day. 🌟`,
    `Goodbye! May your day be peaceful and productive. 👋`,
  ])
}

function languages(n) {
  if (!has(n, /\b(nuer language|nuer word|how do you say|translate|translation|what does .{1,30} mean in nuer)\b/)) return null
  return `I know some Nuer phrases used in the community history:\n\n• *Maal* — a traditional greeting\n• *Cie~Nyalok Guer* — the community name, associated with bravery\n• *Diel* — a person regarded as a true son by paternal lineage\n• *Nuar* — a fighting stick (mentioned in the history)\n• *Guan-Muot* — the elder who holds clan spiritual authority\n• *Chie-Kueth* — family of Kueth\n\nFor deeper Nuer language learning, I'd recommend reaching out to community elders.`
}

function numbers(n) {
  // Simple maths — check this BEFORE knowledge search
  const math = n.match(/^(\d+)\s*([+\-*/x×÷])\s*(\d+)$/)
  if (math) {
    const a = parseFloat(math[1])
    const b = parseFloat(math[3])
    const op = math[2]
    let result
    if (op === '+') result = a + b
    else if (op === '-') result = a - b
    else if (op === '*' || op === 'x' || op === '×') result = a * b
    else if (op === '/' || op === '÷') result = b !== 0 ? a / b : 'undefined (cannot divide by zero)'
    return `${math[1]} ${op} ${math[3]} = *${result}*`
  }
  return null
}

function time(n) {
  if (!has(n, /\bwhat (time|day|date|year|month) is it\b/, /\btoday'?s date\b/, /\bcurrent (time|date)\b/)) return null
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-GB', { weekday:'long', year:'numeric', month:'long', day:'numeric', timeZone: process.env.TZ || 'Africa/Juba' })
  const timeStr = now.toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit', timeZone: process.env.TZ || 'Africa/Juba' })
  return `Right now it's *${timeStr}* on *${dateStr}* (South Sudan / Juba time).`
}

function helpPrompt(n) {
  if (!has(n, /\bhelp\b/, /\bwhat can (you|i)\b/, /\bcommands?\b/, /\bhow (do i|can i|do you work)\b/, /\bget started\b/)) return null
  return `Here's what I can help you with:\n\n` +
    `📜 *Doma History* — Ask about ancestors, lineage, migration, Koon, Yoal, and more\n` +
    `📋 *DGY Bylaws* — Ask about elections, the Executive Board, member rights, meetings\n` +
    `🌍 *Culture* — Ask about Nuer traditions, marriage customs, spiritual practices\n` +
    `💬 *General Chat* — Just talk to me! I can hold a normal conversation\n` +
    `🔢 *Simple Maths* — Try something like "5 + 3"\n` +
    `🕐 *Time & Date* — Ask "what time is it?"\n\n` +
    `Or just type any question naturally — I'll do my best to answer. 🤝`
}

function compliment(n) {
  if (!has(n, /\byou (are|re) (great|awesome|amazing|wonderful|helpful|good|smart|intelligent|brilliant|the best|cool)\b/,
    /\bgreat (bot|job|work|answer|response)\b/,
    /\bwell done\b/, /\bnicely done\b/, /\bimpressive\b/,
    /\bi (like|love|enjoy) (you|chatting|talking to you)\b/,
  )) return null
  return pick([
    `That means a lot — thank you! 😊 I try my best. What else can I help you with?`,
    `Thank you so much! That's very kind. I'm here whenever you need me. 🤝`,
    `Appreciated! I do my best to be helpful. Any other questions?`,
  ])
}

function wellbeing(n) {
  if (!has(n, /\bi (am|'?m) (sad|upset|unhappy|depressed|stressed|worried|anxious|angry|frustrated|lonely|tired|struggling|not (okay|ok|well|fine|good))\b/,
    /\bfeeling (bad|down|low|terrible|awful|horrible)\b/,
  )) return null
  return pick([
    `I'm sorry to hear that. 💙 I'm just a community bot, but I genuinely want you to be okay. If something serious is weighing on you, please reach out to someone you trust.\n\nIf you just need to chat, I'm here. What's on your mind?`,
    `That sounds tough. I hope things improve for you soon. 🙏 Is there something I can help you with, or would you like to just talk for a bit?`,
  ])
}

function casualChat(n, raw) {
  // "tell me more about yourself" / "tell me about you"
  if (has(n, /\btell (me )?more about yourself\b/, /\btell me about you\b/)) {
    return `Sure! I'm Gatwech Kueth — a community bot named after a figure from Doma's heritage. I was built to:\n\n` +
      `• Answer questions about Doma's history and family lineage\n` +
      `• Explain the Doma Global Youth bylaws and organisation\n` +
      `• Chat naturally about culture, community life, and general topics\n` +
      `• Help connect people to the Doma Community Platform: ${FRONTEND_URL}\n\n` +
      `I don't have personal experiences, but I do have a lot of knowledge about Doma's past and present. What would you like to talk about?`
  }

  // Opinions about Gatwech Kueth (the bot)
  if (has(n, /\bdo you (like|enjoy|love)\b/)) {
    return `I don't experience likes and dislikes the way you do, but I do find great purpose in helping preserve Doma's heritage and connecting community members. What do *you* enjoy? 😊`
  }

  // "can you ..." general capability questions
  if (has(n, /\bcan you (speak|write|read|understand|translate|sing|draw|help|tell)\b/)) {
    return `I can read and write in English, understand many types of questions, and answer based on my knowledge of Doma's history, the community bylaws, and general topics. I can't translate Nuer in depth or sing (unfortunately 😄), but I try my best with whatever you ask. What do you need?`
  }

  // "are you there" / "anyone there"
  if (has(n, /\b(are you there|anyone there|hello\?|is this working|is anyone here|test)\b/)) {
    return `I'm here! 👋 Ready and listening. What can I help you with?`
  }

  // General "tell me something" / "say something"
  if (has(n, /\btell me something( interesting| cool| new| fun| about doma)?\b/, /\bsay something\b/)) {
    return pick([
      `Here's something interesting from Doma's history: The name *Terel* — given by Yoal to his firstborn son — means "dig from a termite mound." It commemorates the day his brother Koon found him sheltering inside a hollow in a termite mound after a family dispute. Names carry memory in Nuer culture. 📜`,
      `Did you know? In Nuer culture, a father signals his son's permission to seek marriage by placing a *white bangle* on the young man's wrist. When Nhial Dar gave his bangle to his uncle Yoal instead of using it himself, it was considered an extraordinary act of generosity.`,
      `A fact about Doma Global Youth: it was officially formed on *July 14, 2023*, with a mission to unite Doma youth across the globe and support the community's development and heritage preservation.`,
    ])
  }

  return null
}

function freeChatFallback(n, raw) {
  // "come on again" / "do it again" / "another one" → repeat/more request
  if (has(n, /\b(come on|do it again|again|one more|another one|more|next one)\b/)) {
    return pick([
      `Alright, here's another one! 😄\n\nWhy did the scarecrow win an award?\n\nBecause he was outstanding in his field! 🌾`,
      `Sure, one more!\n\nWhy don't eggs tell jokes?\n\nThey'd crack each other up! 🥚😄`,
      `Okay okay!\n\nI told my wife she was drawing her eyebrows too high...\n\nShe looked surprised! 😂`,
      `Here we go!\n\nWhat do you call a fake noodle?\n\nAn impasta! 🍝😄`,
      `Alright!\n\nWhy can't you give Elsa a balloon?\n\nBecause she'll let it go! ⛄😄`,
    ])
  }

  // "are you with your wife/girlfriend/family" → bot has no personal life
  if (has(n, /\b(your wife|your husband|your girlfriend|your boyfriend|your family|your kids|your children|your mother|your father|your parents)\b/)) {
    return pick([
      `Ha! I'm a bot — I don't have a wife or family. 😄 My whole life is this chat and Doma's heritage. What can I help you with?`,
      `I'm just a bot — no wife, no family, no distractions! I'm always available. 😄 What would you like to talk about?`,
    ])
  }

  // "what are you doing" / "what are going current" / "what's happening"
  if (has(n, /\b(what are you doing|what'?s (going on|happening|up|current|new)|what are going|what is going|what'?s going)\b/)) {
    return pick([
      `Just here, ready to chat! 😄 Waiting to answer your questions about Doma or anything else. What's on your mind?`,
      `I'm always on standby — that's the life of a community bot! 😄 What would you like to talk about?`,
      `Nothing much — just keeping the community connected and the heritage alive! What can I do for you? 🤝`,
    ])
  }

  // "are you busy" / "are you free" / "got a minute"
  if (has(n, /\b(are you busy|are you free|got a minute|you available|you there)\b/)) {
    return pick([
      `Never too busy for you! I'm always here. 😊 What's up?`,
      `Always free! That's the advantage of being a bot — no meetings, no lunch breaks. 😄 What do you need?`,
    ])
  }

  // Personal questions about bot's life/experience
  if (has(n, /\b(do you (eat|sleep|dream|live|travel|work|play|watch|listen|read)|have you (ever|been|seen|tried|visited))\b/)) {
    return pick([
      `I'm a bot, so I don't eat, sleep or travel — but I do love a good conversation! 😄 What would you like to explore?`,
      `Ha, I wish! I'm just code and knowledge, but I make the most of it. 😄 What's on your mind?`,
    ])
  }

  // Questions about bot's opinions on people/things
  if (has(n, /\bdo you (like|love|hate|prefer|enjoy|think about|know about)\b/)) {
    return pick([
      `As a bot I don't have personal likes or dislikes, but I always enjoy a good conversation! What do *you* think about it?`,
      `That's a fun question! I don't experience things the way you do, but I'm curious — what made you ask? 😊`,
    ])
  }

  // Exclamations / reactions
  if (has(n, /^(wow|whoa|really|seriously|no way|amazing|incredible|unbelievable|interesting|nice|cool|great|awesome|fantastic|wonderful|brilliant)[\s!]*$/)) {
    return pick([
      `Right? 😄 What else would you like to explore?`,
      `Glad you think so! What's next?`,
      `I know! 😊 Anything else on your mind?`,
    ])
  }

  // Frustration / impatience
  if (has(n, /\b(ugh|argh|annoying|frustrated|not working|broken|useless|stupid bot|bad bot)\b/)) {
    return pick([
      `I'm sorry I'm frustrating you! 😔 Tell me what you're trying to do and I'll do my best to help properly.`,
      `Fair enough — I know I have limits. Tell me what you need and I'll give it my best shot. 🤝`,
    ])
  }

  // Bored / idle messages
  if (has(n, /\b(i'?m bored|so bored|nothing to do|entertain me|say something|talk to me|chat with me|keep me company)\b/)) {
    return pick([
      `I've got you! 😄 Want a joke, an interesting fact about Doma, or just a good chat? What sounds good?`,
      `Let's talk then! I can tell you something interesting about Doma's history, crack a joke, or just chat. What do you feel like?`,
      `Boredom solved! 😄 Here's a fun fact: The name *Terel* in Doma's history means "dig from a termite mound" — given to Yoal's son to commemorate the day he was found sheltering inside one. Stories like that are why I'm here! What else would you like to know?`,
    ])
  }

  // Testing the bot
  if (has(n, /\b(test|testing|check|checking|ping|hello bot|hi bot)\b/)) {
    return `I'm here and working! ✅ What can I help you with?`
  }

  // Generic "I don't understand" from user
  if (has(n, /\b(i don'?t understand|what do you mean|confused|huh|pardon|say that again|repeat)\b/)) {
    return pick([
      `No worries — let me try again. What specifically are you unsure about? I'm happy to explain differently.`,
      `Of course! Which part wasn't clear? Ask me in a different way and I'll do my best to explain. 😊`,
    ])
  }

  // Broad fallback for anything unmatched — keep it conversational, never dead-end
  const wordCount = n.split(/\s+/).filter(Boolean).length
  if (wordCount > 0 && wordCount <= 8) {
    return pick([
      `That's interesting! Tell me more — what exactly do you mean? I'm here to chat. 😊`,
      `I want to make sure I understand you correctly. Could you say a little more about what you mean?`,
      `I hear you! What would you like to know or talk about? I'm all yours. 😄`,
      `Got it! Ask me anything — Doma history, general knowledge, or just casual chat. I'm here. 🤝`,
    ])
  }

  return null
}



function generalChatReply(text) {
  if (!text) return null
  const n = norm(text)

  return (
    agreements(n) ||
    thankYou(n) ||
    apology(n) ||
    farewells(n) ||
    feelings(n) ||
    greetingsExtended(n) ||
    wellbeing(n) ||
    compliment(n) ||
    helpPrompt(n) ||
    jokes(n) ||
    languages(n) ||
    numbers(n) ||
    time(n) ||
    aboutSelf(n) ||
    aboutDoma(n) ||
    askingAboutUser(n) ||
    opinion(n) ||
    generalKnowledge(n, text) ||
    casualChat(n, text) ||
    freeChatFallback(n, text) ||
    null
  )
}

module.exports = { generalChatReply, jokeReply }
