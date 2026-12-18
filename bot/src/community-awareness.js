'use strict'

const fs = require('node:fs/promises')
const path = require('node:path')

const STATE_PATH = path.join(__dirname, '..', 'data', 'community-awareness-state.json')
const COMMUNITY_IDENTITY = 'Doma Community, Doma Payam/District, Ulang County, Upper Nile State, South Sudan.'

const LESSONS = [
  {
    id: 'community-development',
    text: 'Community development is built through steady work, not promises alone. Choose one need, identify what can be done with the skills and resources already available, agree who will take part, and check progress together.',
  },
  {
    id: 'education-access',
    text: 'When children struggle to access education, families and community members can document the barriers, listen to teachers, and raise specific requests with the relevant education offices. Clear information makes peaceful advocacy more useful.',
  },
  {
    id: 'public-services',
    text: 'Fair access to schools, healthcare, roads, clean water and other public services matters to every community. Where people report gaps, record what is missing and when, seek reliable information, and present concerns respectfully to the responsible institutions.',
  },
  {
    id: 'peaceful-disagreement',
    text: 'A disagreement does not have to become a lasting division. Give each person a chance to explain their concern, check what is known, and look for a fair solution before anger spreads. Protecting life and relationships must come first.',
  },
  {
    id: 'youth-skills',
    text: 'Young people can help shape the future through education, practical skills, farming, business, technology, sport, arts and volunteer service. Their commitment is strongest when it creates opportunities and protects lives.',
  },
  {
    id: 'elders-mentorship',
    text: 'Elders carry experience that can guide younger generations. Sharing community history, mentoring young people and helping families talk through disagreements are practical ways to pass wisdom forward.',
  },
  {
    id: 'women-participation',
    text: 'Community plans are stronger when women take part in setting priorities and making decisions. Make space for their views in meetings, education, business, agriculture, peacebuilding and local initiatives.',
  },
  {
    id: 'girls-opportunity',
    text: 'Every girl deserves dignity, safety, education and the chance to develop her abilities. Families and community leaders can encourage girls to learn, build confidence and take part in shaping their future.',
  },
  {
    id: 'diaspora-connection',
    text: 'Distance need not weaken community ties. People in the diaspora can stay connected by sharing professional knowledge, mentoring students, supporting transparent local projects and listening to the priorities of people at home.',
  },
  {
    id: 'agriculture',
    text: 'Agriculture can strengthen household wellbeing and local livelihoods. Farmers can share practical knowledge, explore cooperation where it is useful, and discuss what tools, training or market access would make their work more productive.',
  },
  {
    id: 'local-enterprise',
    text: 'Small businesses can create useful services and work opportunities. Local entrepreneurs benefit from careful planning, honest record-keeping, fair treatment of customers and learning from one another.',
  },
  {
    id: 'sports-unity',
    text: 'Football and other sports can bring young people together across differences. Fair play, teamwork and respect for opponents make a match more than a competition; they help build trust.',
  },
  {
    id: 'culture-and-music',
    text: 'Music and cultural activities can preserve memory while bringing people together. Artists and cultural groups can use their work to share positive traditions, encourage learning and support peaceful relationships.',
  },
  {
    id: 'accountable-leadership',
    text: 'Responsible leadership means listening, explaining decisions and being answerable for commitments. Citizens can ask clear questions, follow up respectfully and judge progress by actions rather than promises.',
  },
  {
    id: 'good-citizenship',
    text: 'A community is strengthened when people respect one another, protect shared property, verify information before passing it on, and take part constructively in local affairs. Small acts of responsibility build public trust.',
  },
  {
    id: 'evidence-based-advocacy',
    text: 'When raising a concern about public services, separate what people have reported from what has been independently confirmed. Dates, locations and clear examples help institutions understand what needs attention without spreading unverified claims.',
  },
  {
    id: 'reconciliation',
    text: 'Reconciliation takes patience. It can begin with a safe conversation, a trusted mediator and a willingness to hear how others were affected. Forgiveness should not be forced, and safety and dignity must be respected.',
  },
  {
    id: 'health-and-water',
    text: 'Health is shaped by access to care, safe water, sanitation and reliable information. Communities can share verified health guidance and raise service needs with qualified health workers and the responsible authorities.',
  },
  {
    id: 'professional-service',
    text: 'Teachers, health workers, engineers, researchers, administrators and other professionals can contribute through mentorship, practical advice or time-limited volunteer work. Sharing expertise can open paths for the next generation.',
  },
  {
    id: 'transparent-projects',
    text: 'Community fundraising works best when its purpose, target, responsible people and spending are clear. Share updates with contributors and keep simple records so trust can grow around future projects.',
  },
  {
    id: 'family-values',
    text: 'Families prepare children for the future by teaching honesty, respect, cooperation and peaceful ways to solve problems. Children also learn from the example adults set when they disagree.',
  },
  {
    id: 'long-term-planning',
    text: 'Long-term planning starts with practical questions: What does the community need most? What can be measured? Who can contribute? When will progress be reviewed? Shared answers can turn a broad hope into achievable steps.',
  },
  {
    id: 'public-representation',
    text: 'People should be able to raise concerns and participate in decisions that affect their lives. Constructive representation begins with listening to different groups, communicating priorities clearly and seeking fair, lawful solutions.',
  },
  {
    id: 'collective-responsibility',
    text: 'No single person or generation can build a community alone. Young people, elders, women, traditional leaders, public representatives, professionals, families and diaspora members all have a part to play.',
  },
]

const GREETINGS = {
  morning: [
    'Good morning from Doma, following Africa/Juba time. Warm greetings to our members across Africa, the Western world and everywhere else.',
    'Morning greetings from Doma, South Sudan time. Wherever you are—in Africa, the Western world or elsewhere—you are part of this community.',
    'It is morning in Doma on Africa/Juba time. A warm hello to members at home, across Africa, in the Western world and around the globe.',
  ],
  afternoon: [
    'Good afternoon from Doma, following Africa/Juba time. Warm wishes to our members across Africa, the Western world and everywhere else.',
    'Afternoon greetings from Doma, South Sudan time. Wherever you are—in Africa, the Western world or elsewhere—you are part of this community.',
    'It is afternoon in Doma on Africa/Juba time. A warm hello to members at home, across Africa, in the Western world and around the globe.',
  ],
  evening: [
    'Good evening from Doma, following Africa/Juba time. Warm wishes to our members across Africa, the Western world and everywhere else.',
    'Evening greetings from Doma, South Sudan time. Wherever you are—in Africa, the Western world or elsewhere—you are part of this community.',
    'It is evening in Doma on Africa/Juba time. A warm hello to members at home, across Africa, in the Western world and around the globe.',
  ],
}

function isValidState(state) {
  return state !== null &&
    typeof state === 'object' &&
    !Array.isArray(state) &&
    (state.sentTopics === undefined ||
      (state.sentTopics !== null && typeof state.sentTopics === 'object' && !Array.isArray(state.sentTopics)))
}

async function readState(statePath) {
  try {
    const raw = await fs.readFile(statePath, 'utf8')
    const state = JSON.parse(raw)
    if (!isValidState(state)) throw new Error('Community awareness state has an invalid shape.')
    return state
  } catch (error) {
    if (error.code === 'ENOENT') return { sentTopics: {} }
    throw error
  }
}

async function writeState(statePath, state) {
  await fs.mkdir(path.dirname(statePath), { recursive: true })
  const temporaryPath = `${statePath}.${process.pid}.tmp`
  await fs.writeFile(temporaryPath, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
  await fs.rename(temporaryPath, statePath)
}

async function selectNextLesson({ statePath = STATE_PATH, random = Math.random, now = () => new Date() } = {}) {
  const state = await readState(statePath)
  const sentTopics = state.sentTopics || {}
  const unseen = LESSONS.filter((lesson) => !sentTopics[lesson.id])
  const oldestTimestamp = unseen.length
    ? null
    : Math.min(...LESSONS.map((lesson) => Date.parse(sentTopics[lesson.id]) || 0))
  let candidates = unseen.length
    ? unseen
    : LESSONS.filter((lesson) => (Date.parse(sentTopics[lesson.id]) || 0) === oldestTimestamp)
  if (!unseen.length && candidates.length > 1) {
    const withoutPrevious = candidates.filter((lesson) => lesson.id !== state.lastTopicId)
    if (withoutPrevious.length) candidates = withoutPrevious
  }
  const index = Math.min(candidates.length - 1, Math.floor(random() * candidates.length))
  const lesson = candidates[index]

  sentTopics[lesson.id] = now().toISOString()
  await writeState(statePath, { sentTopics, lastTopicId: lesson.id })

  return lesson
}

async function buildCommunityMessage(period, options = {}) {
  const greetings = GREETINGS[period]
  if (!greetings) throw new Error(`Unknown community message period: ${period}`)
  const random = options.random || Math.random
  const greetingIndex = Math.min(greetings.length - 1, Math.floor(random() * greetings.length))
  const greeting = greetings[greetingIndex]
  const lesson = await selectNextLesson({ ...options, random })
  return {
    ...lesson,
    text: `${greeting} ${lesson.text}\n\n${COMMUNITY_IDENTITY}`,
  }
}

module.exports = {
  COMMUNITY_IDENTITY,
  GREETINGS,
  LESSONS,
  buildCommunityMessage,
  selectNextLesson,
}
