'use strict'

/**
 * history-quiz.js
 * Hand-crafted quiz questions built from the Doma history manuscript.
 * Each question has: question, options (A-D), answer, explanation, section.
 */

const QUESTIONS = [
  // ── Part I: Sons of Kiir ───────────────────────────────────────────────────
  {
    q: 'How many wives did Kiir have?',
    opts: ['A) One', 'B) Two', 'C) Three', 'D) Four'],
    answer: 'C',
    explain: 'The history records that Kiir had three wives.',
    section: 'Part I — The Sons of Kiir',
  },
  {
    q: 'Which two sons of Kiir shared the same mother, Duany?',
    opts: ['A) Koon and Thiang', 'B) Jiok and Ngang Kiir', 'C) Bulbek and Ken', 'D) Yoal and Gaiker'],
    answer: 'B',
    explain: 'Jiok and Ngang Kiir (Gaguang Kiir) shared the same mother, Duany.',
    section: 'Part I — The Sons of Kiir',
  },
  {
    q: 'What is the name of the son of Kiir whose descendants are associated with the community of Doma?',
    opts: ['A) Thiang Kiir', 'B) Ngang Kiir', 'C) Jiok', 'D) Kun Kiir'],
    answer: 'C',
    explain: 'Jiok was the father of Bulbek Jiok (Lang), whose son Koon is the founding ancestor of Doma.',
    section: 'Part I — The Sons of Kiir',
  },

  // ── Part I: Jiok and His Children ─────────────────────────────────────────
  {
    q: 'Why was Bulbek Jiok given the nickname "Lang"?',
    opts: [
      'A) He was the eldest son',
      'B) It was his mother\'s name',
      'C) The colour of his bull was yellow or gold',
      'D) He was a great warrior',
    ],
    answer: 'C',
    explain: 'Bulbek became known as Lang because of the colour of his bull — yellow or gold. In Nuer culture, a person may be identified by the colour of a bull he loves.',
    section: 'Part I — Jiok and His Children',
  },
  {
    q: 'Who were the two sons of Jiok recorded in the history?',
    opts: ['A) Koon and Yoal', 'B) Bulbek and Ken', 'C) Thior and Dung', 'D) Dar and Nhial'],
    answer: 'B',
    explain: 'Jiok was the father of Bulbek Jiok (Lang) and Ken.',
    section: 'Part I — Jiok and His Children',
  },
  {
    q: 'What community name is associated with the descendants of Bulbek Jiok?',
    opts: ['A) Chie-Kueth', 'B) Gaat-Kena', 'C) Chie-Lang', 'D) Chie-Yoal'],
    answer: 'C',
    explain: 'Bulbek\'s descendants became associated with the name Chie-Lang, taken from his nickname Lang.',
    section: 'Part I — Jiok and His Children',
  },

  // ── Part II: Bulbek's Household ────────────────────────────────────────────
  {
    q: 'Who was Koon\'s mother?',
    opts: ['A) Nyannguoth', 'B) Kuol Yuel', 'C) Duany', 'D) Nyeduoth'],
    answer: 'B',
    explain: 'Koon\'s mother was Kuol Yuel.',
    section: 'Part II — Bulbek\'s Household',
  },
  {
    q: 'Who were the three sons of Bulbek\'s younger wife Nyannguoth?',
    opts: ['A) Thior, Dung, and Koon', 'B) Dar, Kueth, and Nhial', 'C) Yoal, Gaiker, and Geah', 'D) Terel, Kumdum, and Penjang'],
    answer: 'C',
    explain: 'Bulbek\'s younger wife Nyannguoth had three sons: Yoal (the eldest), Gaiker, and Geah.',
    section: 'Part II — Bulbek\'s Household',
  },
  {
    q: 'What was Yoal\'s position among the sons of Nyannguoth?',
    opts: ['A) Youngest', 'B) Middle child', 'C) Eldest', 'D) Only child'],
    answer: 'C',
    explain: 'Yoal was the eldest of the three sons of Nyannguoth.',
    section: 'Part II — Bulbek\'s Household',
  },

  // ── Part II: Marriage customs ──────────────────────────────────────────────
  {
    q: 'In the Nuer cultural practice described, what was expected regarding marriage order among sons?',
    opts: [
      'A) Youngest could marry first',
      'B) Elder son was expected to marry before his younger brother',
      'C) Any son could marry whenever he wished',
      'D) Father chose who married first',
    ],
    answer: 'B',
    explain: 'An elder son was expected to marry before his younger brother. Marriage order carried social meaning and was connected to respect within the family.',
    section: 'Part II — Marriage Order',
  },
  {
    q: 'What started the dispute that led to Yoal leaving the family?',
    opts: [
      'A) Yoal stole cattle from Koon',
      'B) Gaiker impregnated a girl before his elder brother Yoal had married',
      'C) Dung refused to share cattle with Yoal',
      'D) Koon denied Yoal land',
    ],
    answer: 'B',
    explain: 'The dispute began when Gaiker impregnated a girl before Yoal had married, which was seen as disrespecting Yoal\'s position as elder brother.',
    section: 'Part II — Gaiker\'s Marriage Dispute',
  },
  {
    q: 'What did Yoal do after the family dispute could not be resolved?',
    opts: [
      'A) He went to live with Koon immediately',
      'B) He challenged Gaiker to a fight',
      'C) He left the family home and went into the bush',
      'D) He married without permission',
    ],
    answer: 'C',
    explain: 'Yoal decided to leave rather than continue living amid the dispute. He said he would go into the bush and survive wherever he could.',
    section: 'Part II — Gaiker\'s Marriage Dispute',
  },

  // ── Part II: Koon searches for Yoal ───────────────────────────────────────
  {
    q: 'Who did Koon send first to search for Yoal?',
    opts: ['A) Thior and Dung', 'B) Nhial and Kueth', 'C) Dar and Kueth', 'D) Gaiker and Geah'],
    answer: 'C',
    explain: 'Koon sent his sons Dar and Kueth to search for Yoal — to bring him home alive, or to recover and bury his bones if he had died.',
    section: 'Part II — Koon Searches for Yoal',
  },
  {
    q: 'Where was Yoal found when Koon went to search for him?',
    opts: [
      'A) In a neighbouring village',
      'B) By the Sobat River',
      'C) Sheltering inside a hollow in a termite mound',
      'D) Living with the Dinka',
    ],
    answer: 'C',
    explain: 'Koon found Yoal sheltering inside a hollow in a termite mound, which had been dug out by an animal.',
    section: 'Part II — Koon Searches for Yoal',
  },
  {
    q: 'What did Koon take with him when he went into the bush to search for Yoal?',
    opts: ['A) A cow', 'B) A male goat', 'C) Spears', 'D) Cattle'],
    answer: 'B',
    explain: 'Koon took a male goat with him into the bush. When he found Yoal, he slaughtered the goat.',
    section: 'Part II — Koon Searches for Yoal',
  },

  // ── Part III: White Bangle ─────────────────────────────────────────────────
  {
    q: 'What did a father placing a white bangle on his son\'s hand signify in Nuer culture?',
    opts: [
      'A) The son was now a warrior',
      'B) The father had given permission to seek a wife',
      'C) The son had inherited the family cattle',
      'D) The son was now head of the household',
    ],
    answer: 'B',
    explain: 'A father placed a white bangle on his son\'s hand to show the village that the son had permission to seek a wife and pursue marriage.',
    section: 'Part III — The White Bangle',
  },
  {
    q: 'Who gave his white bangle to Yoal instead of using it for himself?',
    opts: ['A) Koon', 'B) Dar', 'C) Nhial Dar', 'D) Kueth'],
    answer: 'C',
    explain: 'Nhial Dar, son of Dar Koon, gave his white bangle to his uncle Yoal so that Yoal could seek a wife. This was considered an extraordinary act of generosity.',
    section: 'Part III — The White Bangle',
  },
  {
    q: 'Approximately how many cattle could a marriage require according to this history?',
    opts: ['A) 5 to 10', 'B) 15 to 20', 'C) 30 to 50', 'D) 100 or more'],
    answer: 'C',
    explain: 'A marriage could require approximately 30 to 50 cattle, as remembered in this account.',
    section: 'Part III — The White Bangle',
  },

  // ── Part III: Terel ────────────────────────────────────────────────────────
  {
    q: 'What is the meaning of the name Terel?',
    opts: [
      'A) Son of the river',
      'B) Dig from a termite mound',
      'C) Gift of the ancestors',
      'D) Firstborn of the family',
    ],
    answer: 'B',
    explain: 'Terel combines Tet (dig) and Rel (termite mound). Yoal gave this name to his firstborn son to commemorate the place where Koon found him.',
    section: 'Part III — Yoal Marries and Terel Is Born',
  },
  {
    q: 'Who was the mother of Terel?',
    opts: ['A) Nyannguoth', 'B) Kuol Yuel', 'C) Kuol Yor', 'D) Nyeduoth Jach'],
    answer: 'C',
    explain: 'Yoal married Kuol Yor, and she gave birth to Terel.',
    section: 'Part III — Yoal Marries',
  },

  // ── Part IV: Descendants ───────────────────────────────────────────────────
  {
    q: 'What were the branches associated with Chie-Kueth?',
    opts: [
      'A) Chie-Lang, Chie-Yoal, Chie-Dung',
      'B) Chie-Terel, Chie-Kuoth, and Chie-Penjang',
      'C) Gaat-Bulbek, Gaat-Kena, Chie-Lang',
      'D) Chie-Gaiker, Chie-Geah, Chie-Yoal',
    ],
    answer: 'B',
    explain: 'The branches associated with Chie-Kueth include Chie-Terel, Chie-Kuoth, and Chie-Penjang.',
    section: 'Part IV — Descendants of Yoal and Koon',
  },
  {
    q: 'What does the community expression "Cie~Nyalok Guer" refer to?',
    opts: [
      'A) The founding ancestor Koon alone',
      'B) The Sobat River settlement',
      'C) The whole community, associated with bravery',
      'D) The name of the original homeland',
    ],
    answer: 'C',
    explain: '"Cie~Nyalok Guer" refers to the whole community, not Koon alone. It is associated with bravery and a strong response when the community is harmed or wronged.',
    section: 'Part IV — Koon and the Community of Doma',
  },
  {
    q: 'Who is remembered as the founding ancestor of the community of Doma?',
    opts: ['A) Bulbek Jiok', 'B) Yoal', 'C) Kiir', 'D) Koon'],
    answer: 'D',
    explain: 'Koon is remembered as the founding ancestor and ancestral father of the Doma community.',
    section: 'Part IV — Koon and the Community of Doma',
  },

  // ── Part V: Migration ──────────────────────────────────────────────────────
  {
    q: 'During whose time did the major migration of the Eastern Jikany from Bentiu take place?',
    opts: ['A) Koon and Yoal', 'B) Latjor Diyian and Nyeguech', 'C) Bulbek and Ken', 'D) Jiokthiang and Both'],
    answer: 'B',
    explain: 'The movement of Kueth Bulbek\'s family took place after the major migration of the Eastern Jikany from Bentiu, during the time of Latjor Diyian and his wife Nyeguech, who was remembered for her spiritual power.',
    section: 'Part V — Migration from Bentiu',
  },
  {
    q: 'What is the name of the place now known as Nasir, mentioned in the migration history?',
    opts: ['A) Jerwang', 'B) Kuerege', 'C) Luakpiny', 'D) Sulup'],
    answer: 'C',
    explain: 'Luakpiny is now known as Nasir. Gaa-Jiok reached Luakpiny and other areas where they settled.',
    section: 'Part V — Migration from Bentiu',
  },

  // ── Part V: Yut Chaam & the Udder ─────────────────────────────────────────
  {
    q: 'What was the title of the elder who held clan spiritual authority among the Nuer?',
    opts: ['A) Nuar', 'B) Diel', 'C) Guan-Muot', 'D) Chie-Lang'],
    answer: 'C',
    explain: 'The elder who held the clan\'s spiritual authority was called the Guan-Muot. During the settlement along the Sobat, this role was held by Yut Chaam of Gaat-Kena.',
    section: 'Part V — Clan Elder and Spiritual Authority',
  },
  {
    q: 'What part of a slaughtered cow was traditionally given to the Guan-Muot (clan elder)?',
    opts: ['A) The head', 'B) The liver', 'C) The udder', 'D) The hind leg'],
    answer: 'C',
    explain: 'The udder of a slaughtered cow was given to the elder who held the clan\'s spiritual authority. It was considered an important and respected part of the ceremony.',
    section: 'Part V — Yut Chaam and the Udder',
  },
  {
    q: 'Who challenged his uncle Both about why they allowed Gaat-Kena to take the udder of their slaughtered bull?',
    opts: ['A) Yoal', 'B) Koon', 'C) Gaiker', 'D) Jiokthiang'],
    answer: 'D',
    explain: 'Jiokthiang grew tired of keeping his feelings inside and confronted his uncle Both about the matter.',
    section: 'Part V — Jiokthiang Challenges His Uncle',
  },
  {
    q: 'What weapon did Both prepare before confronting Yut Chaam?',
    opts: ['A) A spear only', 'B) A bow and arrow', 'C) A fighting stick called Nuar', 'D) A sword'],
    answer: 'C',
    explain: 'Both went into the bush, cut a tree branch, and shaped it into a fighting stick known as Nuar. He placed it in freshly gathered cow dung for six days to strengthen it.',
    section: 'Part V — The Bull Is Slaughtered Without Yut Chaam',
  },
  {
    q: 'How did Both trick Yut Chaam regarding the bull ceremony?',
    opts: [
      'A) He held the ceremony at night',
      'B) He slaughtered the bull before Yut Chaam arrived and gave the udder to himself',
      'C) He moved the community to a new location',
      'D) He invited a different elder',
    ],
    answer: 'B',
    explain: 'Both slaughtered the bull in Yut Chaam\'s absence. When Yut Chaam arrived and asked for the udder, he was told it had already been cooked and eaten.',
    section: 'Part V — The Bull Is Slaughtered Without Yut Chaam',
  },

  // ── Part V: Gach Bil ───────────────────────────────────────────────────────
  {
    q: 'What happened to Gach Bil during the fighting between Gaat-Bulbek and Gaat-Kena?',
    opts: [
      'A) He fled to Bentiu',
      'B) He was captured and released several times, then killed by one group',
      'C) He became a peace mediator',
      'D) He joined the other side',
    ],
    answer: 'B',
    explain: 'As Gaat-Bulbek gained the advantage, Gach Bil was captured by several groups who recognised him and let him go. Eventually, another team arrived and one man pierced him with a spear and killed him.',
    section: 'Part V — The Fighting Between Gaat-Bulbek and Gaat-Kena',
  },
  {
    q: 'What does the song about Gach Bil say approximately?',
    opts: [
      'A) He died bravely in battle',
      'B) His flesh will be eaten by birds; we did not intend to kill you',
      'C) He was a traitor to his people',
      'D) He will be remembered as a hero',
    ],
    answer: 'B',
    explain: '"Gach Bilrial, bi diit ji cam, kuic ney ji nak" means approximately: "Gach Bilrial, your flesh will be eaten by birds; we did not intend to kill you."',
    section: 'Part V — The Song for Gach Bil',
  },
  {
    q: 'What was the main result of the death of Gach Bil?',
    opts: [
      'A) Peace was made between the two groups',
      'B) Gaat-Kena won the conflict',
      'C) The separation of Gaat-Majiok — Gaat-Bulbek migrated northward',
      'D) Both groups merged into one',
    ],
    answer: 'C',
    explain: 'The death of Gach Bil and the refusal to disclose the perpetrator contributed to the lasting separation of Gaat-Majiok. Gaat-Bulbek then migrated northward from Jerwang through Yuolkot and Sulup.',
    section: 'Part V — Separation and Migration',
  },

  // ── Family arrangement ─────────────────────────────────────────────────────
  {
    q: 'After Yoal returned, what arrangement did Koon propose for the brothers?',
    opts: [
      'A) All brothers would live together',
      'B) Thior take Geah, Dung take Gaiker, and Koon live with Yoal',
      'C) Yoal would lead a new community alone',
      'D) Gaiker and Geah would leave the family',
    ],
    answer: 'B',
    explain: 'Koon proposed that Thior take Geah, Dung take Gaiker, and Koon himself live with Yoal. This separated the brothers whose relationship had become strained while keeping them connected.',
    section: 'Part II — The Brothers\' New Arrangement',
  },
  {
    q: 'Which family branch is associated with Chie-Yoal in Chie-Kueth?',
    opts: ['A) Chie-Dung', 'B) Chie-Buop Thior', 'C) Chie-Yoal in Chie-Kueth', 'D) Chie-Gaiker'],
    answer: 'C',
    explain: 'The family branches remembered through the arrangement include Chie-Yoal in Chie-Kueth; Chieng-Gaiker in Chie-Dung (also called Chie-Guandong); and Chie-Chuol Geah in Chie-Buop Thior.',
    section: 'Part II — The Brothers\' New Arrangement',
  },
]

// ── Quiz engine ───────────────────────────────────────────────────────────────

// Track recently used question indices per chat to avoid repeats
const recentByChat = new Map()

function getRandomQuestion(chatId) {
  const recent = recentByChat.get(chatId) || []

  // Filter out recently asked questions (last 5)
  let available = QUESTIONS.map((q, i) => i).filter(i => !recent.includes(i))
  if (available.length === 0) {
    // Reset if all used
    recentByChat.set(chatId, [])
    available = QUESTIONS.map((_, i) => i)
  }

  const idx = available[Math.floor(Math.random() * available.length)]

  // Update recent
  const newRecent = [...recent, idx].slice(-5)
  recentByChat.set(chatId, newRecent)

  return QUESTIONS[idx]
}

function formatQuestion(q, showAnswer = false) {
  let text = `📚 *History Quiz — Doma Community*\n`
  text += `_${q.section}_\n\n`
  text += `*${q.q}*\n\n`
  text += q.opts.map(o => `${o}`).join('\n')

  if (showAnswer) {
    text += `\n\n✅ *Answer: ${q.answer}*\n`
    text += `📖 ${q.explain}`
  } else {
    text += `\n\n_Reply with A, B, C or D_`
  }

  return text
}

function formatQuestionOnly(q) {
  return formatQuestion(q, false)
}

function formatWithAnswer(q) {
  return formatQuestion(q, true)
}

function checkAnswer(q, userAnswer) {
  const a = userAnswer.trim().toUpperCase().replace(/[^ABCD]/g, '')
  if (!a) return null
  const correct = a === q.answer
  return {
    correct,
    text: correct
      ? `✅ *Correct!* Well done!\n\n📖 ${q.explain}\n\n— Gatwech Kueth`
      : `❌ *Not quite.* The correct answer is *${q.answer}*.\n\n📖 ${q.explain}\n\n— Gatwech Kueth`,
  }
}

// Active quizzes: chatId → { question, askedAt }
const activeQuizzes = new Map()

function startQuiz(chatId) {
  const q = getRandomQuestion(chatId)
  activeQuizzes.set(chatId, { question: q, askedAt: Date.now() })
  return formatQuestionOnly(q)
}

function getActiveQuiz(chatId) {
  const entry = activeQuizzes.get(chatId)
  if (!entry) return null
  // Expire after 10 minutes
  if (Date.now() - entry.askedAt > 10 * 60 * 1000) {
    activeQuizzes.delete(chatId)
    return null
  }
  return entry.question
}

function clearActiveQuiz(chatId) {
  activeQuizzes.delete(chatId)
}

function totalQuestions() {
  return QUESTIONS.length
}

module.exports = {
  startQuiz,
  getActiveQuiz,
  clearActiveQuiz,
  checkAnswer,
  formatWithAnswer,
  totalQuestions,
  QUESTIONS,
}
