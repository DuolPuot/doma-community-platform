'use strict'

const SOURCE = 'Ulang County: A Reflection on its Historical Journey and Creation, Kor Chop Leek, February 29, 2024'

const entries = [
  {
    match: /\b(who (?:inhabit|live|lives|inhabits)|resident[s]?|inhabitant[s]?|population of ulang|who inhabit ulang)\b/i,
    answer: 'Ulang is inhabited mainly by Chie-Lang, a sub-clan of Gajiok of the Eastern Jikany Nuer. Chie-Lang is traditionally divided into three major sections: Cie-Thior, Cie-Duong and Chiengkueth/Kon Bulbek.\n\nThe PDF also identifies communities and settlements such as Cie-Thior, Cie-Lony, Cie-Ngon, Cie-Walok, Cie-Duong, Cie-Both, Cie-Korway, Cie-Guandong and Cie-Kueth. Residents preserve lineage and social organisation through elders, traditional chiefs and family histories.',
  },
  {
    match: /\b(ulang (?:county )?(?:history|origin|creation|administrative history)|history of ulang|creation of ulang|when was ulang (?:created|formed))\b/i,
    answer: 'Ulang was established as a sub-district under Nasir District during the British colonial period, believed to be around the 1930s. It became an independent county in 2005 under the Comprehensive Peace Agreement. Ulang Town is the county headquarters and sits along the Sobat River.\n\nThe source identifies Duer Tut Duer as Ulang’s first commissioner. Later commissioners named in the document include David B. Minydet, James Duer Chuol, Peter Chuol Biel Badeng and Gatkuoth Biem before the December 2013 crisis.',
  },
  {
    match: /\b(ulang.{0,30}(geograph|location|boundar|border)|geograph.{0,30}ulang|boundar.{0,30}ulang)\b/i,
    answer: 'Ulang County is in northeastern Upper Nile State, South Sudan. It borders Ethiopia to the east, Nasir/Luakpiny to the east/south-east, Akoba to the south, Nyirol to the west and Baliet to the north. The reference text gives a location near 8 degrees 39 minutes north and 32 degrees 43 minutes east, an area of about 4,827 square kilometres, and the Sobat River corridor as the principal physical feature.\n\nBoundary demarcation should be checked against current official government and OCHA maps.',
  },
  {
    match: /\b(population|census|how many people|people live|121.?922|80.?000)\b/i,
    answer: 'The historical PDF reports that the 2008 census gave Ulang County a population above 80,000. It cites a UNOCHA population projection of about 121,922 people in 2022. These are historical estimates, not a confirmed 2026 resident count.\n\nA separate Doma Payam census entry in the 2008 census recorded 19,075 residents: 11,160 male, 7,915 female and 2,820 households.',
  },
  {
    match: /\b(payam|payams|boma|subdivision|administrative structure)\b/i,
    answer: 'The historical reflection lists eight Payams in Ulang County: Doma, Ying, Barmach, Nyangore, Yomding, Kuich, Kurmuot 1 and Kurmuot 2. Ulang Town is the county headquarters. Administrative classifications have changed over time, so Boma boundaries should be confirmed through current official and humanitarian maps.',
  },
  {
    match: /\b(sobat|river|physical feature|geography|forest|wildlife|natural resource)\b/i,
    answer: 'The Sobat River is the county’s defining waterway. It is formed where the Baro and Pibor rivers meet, flows through Nasir and Ulang and reaches the White Nile near Malakal. The landscape is flat lowland with grasslands, savannah, acacia and other forests, wetlands and seasonal swamps.\n\nThe PDF describes wildlife including elephants, giraffes, buffalo, antelope, lions and leopards, and mentions wildlife, timber and potential mineral and oil reserves.',
  },
  {
    match: /\b(livelihood|livelihoods|economy|cattle|fishing|farm|sorghum|maize|crops|toich|pastoral)\b/i,
    answer: 'Residents traditionally combine cattle keeping, farming, fishing and local trade. Cattle provide dowries, compensation, ritual and economic value. Crops include sorghum, maize, groundnuts, okra, tomatoes, pumpkins and watermelons. The document also names fishing tools such as nets, hooks and traditional spears.\n\nFamilies move cattle to toich or wetland grazing areas during the dry season, usually beginning in late December or January, for water, grazing and fishing. They return to villages to cultivate as rains begin.',
  },
  {
    match: /\b(school|education|university|health|hospital|clinic|infrastructure|road|airstrip|transport)\b/i,
    answer: 'Ulang Primary Healthcare Center is described as the only secondary referral facility in the county, supported at different times by UNKEA, Goal Ireland and MSF-Spain. Ulang Primary School and Jioge Secondary School are the principal named schools. The document notes eight concrete payam primary schools and many semi-structured or under-tree schools.\n\nThe county depends heavily on road access to Malakal and Ethiopia, river transport and an expensive air connection. The document identifies limited road reliability, unsafe transport and an airstrip close to residential and school areas as major infrastructure challenges.',
  },
  {
    match: /\b(chief|chiefs|chieftain|chieftaincy|traditional leader|traditional leaders|traditional leadership|governance|head chief|sub-chief|paramount chief)\b/i,
    answer: 'The PDF describes a traditional chieftaincy system from Head-Chief and Paramount Chief down to Sub-Chief and junior titles. Chiefs settle marriage, theft, killing, compensation, revenge, rape, incest and communal disputes and support local unity.\n\nIt identifies Diew Gai Kuei as the first Head-Chief and Moyong Chuol Pinyin as his deputy. Later named local chiefs include Gatluak Buop, Ding Chotkuach, Reath Wuol, Kailech Dhol and many others; exact succession should be confirmed with community records.',
  },
  {
    match: /\b(jikany|migration|migrat|latjor|nyaguec|nyagueh|wath.?ngook|wath.?yoka)\b/i,
    answer: 'The PDF traces Chie-Lang and Eastern Jikany migration from Western Jikany near Bentiu toward the Sobat and Pibor valleys during the eighteenth and nineteenth centuries. Latjor Dinyian is presented as a major leader, with Nyaguec remembered as a diviner. Wath-Ngook is described as the “Ford of Blue Heron” crossing to the eastern bank of the Nile.\n\nThe text is based partly on oral tradition and Gabriel Giet Jal’s migration research, so exact dates and every relationship should remain distinguished from independently verified records.',
  },
  {
    match: /\b(chie.?lang|chie.?thior|chie.?duong|ciengduong|kueth kon|bulbek|yoal|gaiker|lineage|section[s]?|clan[s]?)\b/i,
    answer: 'Chie-Lang is a sub-clan of Gajiok and traces its name to Bulbek (Lang). The main sons named in the document are Dung, Thior, Koon/Kon, Gey/Geah, Gaiker and Yoal.\n\nThree major branches are Chie-Thior, Chie-Duong and Chiengkueth/Kon Bulbek. Kueth Kon Lang’s descendants occupied Doma, Mahn, Nyeyin and Lony Deng Yuel. Chie-Thior sections include Cie-Lony, Cie-Ngon and Cie-Walok; Chie-Duong areas include Cie-Both, Cie-Korway, Cie-Guandong and Cie-Kueth.',
  },
  {
    match: /\b(conflict|2013|2014|civil war|displacement|flood|crisis|peace|development|challenges)\b/i,
    answer: 'The document describes fighting reaching Ulang in April 2014, causing displacement, injuries and deaths, looting, burned homes and evacuation to Ethiopia. It records the county remaining a stronghold of opposition forces until the revitalized peace agreement and unity government.\n\nMajor continuing challenges are flooding, insecurity, poor roads, limited transport, communal conflict, weak public services, poverty and under-development. It calls for peacebuilding, reconciliation and infrastructure investment.',
  },
  {
    match: /\b(history|ulan(g|g county)|doma|resident|people)\b/i,
    answer: 'Ulang County was established as a sub-district under Nasir District around the 1930s and became an independent county in 2005. It lies along the Sobat River in Upper Nile State and is associated mainly with Chie-Lang of Eastern Jikany Nuer.\n\nThe population, livelihoods, chiefs, migration history and settlement patterns are described through oral history and published records. Uncertain genealogy and boundary claims should remain clearly marked.',
  },
]

function findUlangDocumentAnswer(query) {
  for (const entry of entries) {
    if (entry.match.test(query)) return `${entry.answer}\n\nSource: ${SOURCE}`
  }
  return null
}

module.exports = { findUlangDocumentAnswer }
