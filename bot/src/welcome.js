'use strict'

/**
 * welcome.js — Rich, varied welcome messages for new group members.
 *
 * Five styles rotate based on join count so each new member gets a
 * different feel: Warm & Respectful, Professional, Inspirational,
 * Motivational, and Funny/Engaging.
 *
 * Each welcome has three parts:
 *   1. Main welcome message
 *   2. Follow-up engagement prompt (sent 3 seconds later)
 *   3. Fun fact / community teaser (sent 6 seconds later)
 */

const FRONTEND_URL = process.env.FRONTEND_URL || 'https://domacommunity.org'

// Track how many members have joined (to rotate styles)
let joinCount = 0

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

// ─────────────────────────────────────────────────────────────────────────────
//  STYLE 1 — Warm & Respectful
// ─────────────────────────────────────────────────────────────────────────────
function warmWelcome(name) {
  return {
    main:
      `🎉 *Welcome to the Doma Heritage & Dialogue group, ${name}!*\n\n` +
      `We are truly glad you are here. 🤝\n\n` +
      `This is the digital home of the *Chie-Kueth* — the family of Kueth — the people of *Doma, Ulang County, Upper Nile State, South Sudan*.\n\n` +
      `Here, we preserve our history, celebrate our culture, share news, and keep the community connected — wherever in the world we may be.\n\n` +
      `I'm *Gatwech Kueth*, your community guide. I'm always here if you have questions.\n\n` +
      `Welcome home, ${name}. 🌍`,

    followUp:
      `👋 ${name}, to get you started — feel free to:\n\n` +
      `• Say *hello* and introduce yourself 😊\n` +
      `• Ask me anything about *Doma's history*\n` +
      `• Type */quiz* for a fun history challenge\n` +
      `• Visit our platform: ${FRONTEND_URL}\n\n` +
      `Don't be shy — this is your community! 🤝`,

    teaser: pick([
      `📜 *Did you know?* The name *Terel* in Doma's history means "dig from a termite mound" — given by Yoal to his firstborn son to remember the place where his brother Koon found him after a family dispute. Every name in our history carries a story!`,
      `📜 *Did you know?* The Doma community is also known as *"Cie~Nyalok Guer"* — a name associated with bravery and collective strength. Our ancestors were remarkable people!`,
      `📜 *Did you know?* In Nuer culture, a father places a *white bangle* on his son's hand to give him permission to seek a wife. When Nhial Dar gave his bangle to his uncle Yoal instead of using it for himself — that act of generosity became part of our community's heritage.`,
    ]),
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  STYLE 2 — Professional & Formal
// ─────────────────────────────────────────────────────────────────────────────
function professionalWelcome(name) {
  return {
    main:
      `🌟 *${name} has joined the Doma Heritage & Dialogue group.*\n\n` +
      `On behalf of the community, we extend a warm and sincere welcome to you.\n\n` +
      `This group is a platform for the *Chie-Kueth* community — dedicated to the preservation of our heritage, the sharing of knowledge, and the strengthening of our bonds as a people.\n\n` +
      `We are glad to have you with us. Your presence adds value to this space.\n\n` +
      `— *Gatwech Kueth*, Community Guide 🤝`,

    followUp:
      `${name}, here is what this community offers:\n\n` +
      `📜 *History* — The full story of Koon, our ancestors, and the Sobat River migration\n` +
      `📋 *Organisation* — Doma Global Youth bylaws and community governance\n` +
      `🌍 *Culture* — Nuer traditions, customs, and practices\n` +
      `📰 *News & Events* — Updates from the Doma community worldwide\n` +
      `🤖 *Interactive Q&A* — Ask me anything, anytime\n\n` +
      `We encourage you to participate, share your voice, and contribute to our shared story.`,

    teaser:
      `📌 *Quick start:* Type */quiz* to test your knowledge of Doma's history, or simply ask me a question like _"Who was Koon?"_ or _"What is Article 6 of the DGY bylaws?"_`,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  STYLE 3 — Inspirational
// ─────────────────────────────────────────────────────────────────────────────
function inspirationalWelcome(name) {
  return {
    main:
      `✨ *${name} — welcome to something bigger than yourself.*\n\n` +
      `You have just joined the *Doma Heritage & Dialogue* group — a community built on the foundation of our ancestors' courage, the wisdom of our elders, and the dreams of our youth.\n\n` +
      `_"A people without the knowledge of their past history, origin and culture is like a tree without roots."_ — Marcus Garvey\n\n` +
      `You are now connected to the roots, ${name}. The story of Doma — the Chie-Kueth, the family of Kueth — is now also your story to carry forward. 🌍\n\n` +
      `I'm *Gatwech Kueth*, your guide. I'm here to help you explore it all.`,

    followUp:
      `💡 ${name}, here is a thought:\n\n` +
      `Every generation has a responsibility to pass on what it knows. By being here — by asking questions, sharing memories, and staying connected — *you are already contributing* to the preservation of Doma's legacy.\n\n` +
      `Start by asking me one question about our history. Any question. Let's begin the conversation. 🌱`,

    teaser: pick([
      `🌟 *Inspiring fact:* Doma Global Youth (DGY) was founded on *July 14, 2023* — by young people who believed that the diaspora could stay connected and make a difference. You are now part of that movement.`,
      `🌟 *Legacy moment:* When Koon found his brother Yoal alone in the bush, sheltering in a termite mound, he did not leave him. He stayed, spoke, and brought him home. That is the spirit of this community — *no one is left behind.*`,
    ]),
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  STYLE 4 — Motivational & Energetic
// ─────────────────────────────────────────────────────────────────────────────
function motivationalWelcome(name) {
  return {
    main:
      `🔥 *LET'S GO, ${name.toUpperCase()}! YOU JUST JOINED THE DOMA FAMILY!* 🔥\n\n` +
      `This is not just a chat group — this is a *movement*. A community of people from Ulang County, South Sudan and across the globe, committed to knowing where they come from and building something better together.\n\n` +
      `You are now part of the *Chie-Kueth* — the family of Kueth. And we do not do things halfway around here. 💪\n\n` +
      `I'm *Gatwech Kueth* — your community bot, guide, and occasional quiz master. I'm glad you're here.\n\n` +
      `Now — *introduce yourself!* Tell us your name, where you are, and one thing you know about Doma. Let's go! 🚀`,

    followUp:
      `💥 ${name}, quick challenge — can you answer this?\n\n` +
      `_Who is remembered as the founding ancestor of the Doma community?_\n\n` +
      `A) Kiir  B) Jiok  C) Koon  D) Yoal\n\n` +
      `Reply with *A, B, C or D* — or type */quiz* for a full history challenge! 🏆`,

    teaser: pick([
      `🏆 *Community challenge:* The first person to correctly answer 5 history quiz questions in a row earns the title of *Doma Heritage Champion* for the week! Type */quiz* to start. 👑`,
      `🔥 *Fun fact:* The Doma community name "Cie~Nyalok Guer" is associated with *bravery and a fierce response when wronged*. Our ancestors did not back down. Neither should we. 💪`,
    ]),
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  STYLE 5 — Funny & Engaging
// ─────────────────────────────────────────────────────────────────────────────
function funnyWelcome(name) {
  const jokes = [
    {
      main:
        `😂 *ALERT! ALERT! A new human has entered the group!*\n\n` +
        `${name}, welcome! 🎉\n\n` +
        `I'm *Gatwech Kueth* — the community bot. I've been waiting for you. Well, technically I've been waiting for everyone, but today I'm waiting for *you* specifically. 😄\n\n` +
        `You've just joined the *Doma Heritage & Dialogue* group — the digital home of the Chie-Kueth, the people of Doma, Ulang County, South Sudan. We talk history, culture, news, and yes — the occasional terrible joke. You're in the right place. 🤝`,

      followUp:
        `Okay ${name}, I have one rule in this group:\n\n` +
        `*Rule 1:* You MUST introduce yourself. 😄\n` +
        `*Rule 2:* If you can't remember Rule 1, see Rule 1.\n\n` +
        `Seriously though — say hello! Tell us where you are and what brought you here. We promise we don't bite. I'm a bot — I literally cannot bite. 🤖`,

      teaser:
        `🤭 *Fun fact about me:* Someone once asked if I have a wife. I told them I'm a bot with no wife, no family, and no lunch breaks. They felt sorry for me. I told them not to worry — I have 35 history quiz questions to keep me company. 😄\n\nType */quiz* if you want to try one!`,
    },
    {
      main:
        `🥳 *${name} has entered the chat!*\n\n` +
        `Everyone hide the— just kidding, everyone's welcome here! 😄\n\n` +
        `${name}, you've joined the *Doma Heritage & Dialogue* group. I'm *Gatwech Kueth*, the community bot — think of me as the guide who knows everything about Doma's history but still manages to tell a bad joke every now and then.\n\n` +
        `Seriously though — welcome! 🤝 This is the digital home of the *Chie-Kueth* — the family of Kueth — the people of Doma, Ulang County, Upper Nile State, South Sudan.`,

      followUp:
        `${name}, I'm going to ask you a question that our ancestors never had to answer:\n\n` +
        `*What do you call a Doma community bot who knows all 19 sections of the history manuscript?*\n\n` +
        `...Me! 😄 Gatwech Kueth, at your service!\n\n` +
        `Now seriously — introduce yourself and ask me anything. History, culture, bylaws, jokes — I've got you covered. 🤝`,

      teaser:
        `😄 *Joke of the day:* Why did the history book go to therapy?\n\nBecause it had too many issues! 📚\n\nSpeaking of history — type */quiz* to test your knowledge of Doma's story. I promise the questions are better than my jokes. 😄`,
    },
  ]
  return pick(jokes)
}

// ─────────────────────────────────────────────────────────────────────────────
//  Main export — picks a style and returns all three message parts
// ─────────────────────────────────────────────────────────────────────────────

function getWelcomeMessages(name) {
  joinCount++
  const style = joinCount % 5

  let messages
  switch (style) {
    case 1: messages = warmWelcome(name);          break
    case 2: messages = professionalWelcome(name);  break
    case 3: messages = inspirationalWelcome(name); break
    case 4: messages = motivationalWelcome(name);  break
    default: messages = funnyWelcome(name);        break
  }

  return messages  // { main, followUp, teaser }
}

module.exports = { getWelcomeMessages }
