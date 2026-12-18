'use strict'

const { findTextMatches } = require('./knowledge-search')

const sections = [
  {
    part: 'Introduction',
    section: 'A Note on This History',
    paragraphs: [
      `This manuscript brings together the family history and community memories provided so far. It follows the ancestral line from Kiir and Jiok to Bulbek Jiok (Lang), Koon, and their descendants, then records the migration and conflict remembered in the history of Gaat-Bulbek and Gaat-Kena.`,
      `Names, relationships, cultural practices, and events have been retained as supplied. Where a name, relationship, or meaning remains uncertain, the text does not fill the gap with an assumption. This is a continuing manuscript; further details from elders and family members can be incorporated as they are collected.`,
      `The purpose is to preserve the history faithfully and make it readable for community members, younger generations, elders, and researchers.`,
    ],
  },
  {
    part: 'Part I',
    section: '1. The Sons of Kiir',
    paragraphs: [
      `The history of Koon and the community of Doma begins with the family of Kiir. Kiir had three wives. The sons recorded in this family history are Thiang Kiir, Jiok, Ngang Kiir (Gaguang Kiir), and Kun Kiir (Gaguong). Jiok and Ngang Kiir shared the same mother, Duany. The maternal relationships of the other sons have not yet been fully established.`,
      `These names form the beginning of the family line. Preserving them is essential to understanding the generations that followed and the relationships among the branches of the community.`,
    ],
  },
  {
    part: 'Part I',
    section: '2. Jiok and His Children',
    paragraphs: [
      `Jiok was the father of Bulbek Jiok, known by the nickname Lang, and Ken. Bulbek and Ken are remembered as sons of Jiok.`,
      `Bulbek became known as Lang because of the color of his bull, described as yellow or gold. In Nuer culture, a person may be honored or identified by the color of a bull he particularly loves. The animal’s color can become a nickname that continues through family memory. Bulbek’s descendants became associated with the name Chie-Lang.`,
      `The name Lang therefore carries a family connection to Bulbek and to the bull whose color gave rise to the nickname.`,
    ],
  },
  {
    part: 'Part I',
    section: '3. Bulbek Jiok (Lang) and His Household',
    paragraphs: [
      `Bulbek Jiok (Lang) was the father of Koon. Koon’s mother was Kuol Yuel. Bulbek’s elder sons were Thior, Dung, and Koon. By the time the younger sons grew up, these elder sons had married and established their own homes.`,
      `Bulbek also had a younger wife, Nyannguoth, who lived with her sons. Her sons were Yoal, Gaiker, and Geah. Yoal was the eldest of the three. The distinction between the elder sons and the sons of Nyannguoth became important in the family events that followed.`,
    ],
  },
  {
    part: 'Part II',
    section: '4. Marriage Order and Family Responsibility',
    paragraphs: [
      `In the Nuer cultural practice described here, an elder son was expected to marry before his younger brother, just as an elder daughter was expected to marry before her younger sister. Marriage order carried social meaning and was connected to respect within the family.`,
      `If a younger daughter married before her elder sister, compensation could be paid to the father of the elder daughter and kept until she later married. There was no corresponding compensation for a younger son marrying before an elder brother. Nevertheless, such a marriage could create conflict because it might be seen as disregarding the elder brother’s place.`,
      `These expectations were part of the family’s social order. When they were challenged, the consequences could affect relationships across the household.`,
    ],
  },
  {
    part: 'Part II',
    section: '5. Gaiker’s Marriage Dispute',
    paragraphs: [
      `The dispute began when Gaiker impregnated a girl before his elder brother Yoal had married. Bulbek’s elder sons—Thior, Dung, and Koon—called a meeting to resolve the matter peacefully and consider how Gaiker could marry the girl.`,
      `The meeting became tense. Yoal was angry, while Geah supported Gaiker. The brothers did not reach an amicable agreement. The conflict deepened when Geah also impregnated another girl.`,
      `Yoal, as the eldest son of Nyannguoth, felt that his position had not been respected. He decided to leave rather than continue living amid the dispute. He said, in substance, that the family might destroy itself over the matter, but he would leave and survive wherever he could, even if he had to live in the bush. He would not go to any of his elder brothers’ homes.`,
      `Yoal left the family home and went into the bush.`,
    ],
  },
  {
    part: 'Part II',
    section: '6. Koon Searches for Yoal',
    paragraphs: [
      `Koon became worried because no one knew whether Yoal was alive or dead. He sent his sons Dar and Kueth to search for their uncle. If they found him alive, they were to bring him home. If he had died, they were to recover and bury his remaining bones.`,
      `The family’s traditional beliefs gave importance to the proper handling of a person who died away from home. When illness, death, or other misfortune affected a family, relatives might seek a spiritual leader’s help to understand what was happening and to address it.`,
      `Dar and Kueth searched throughout the day but did not find Yoal. They returned and reported to Koon.`,
      `The next day Koon went into the bush himself, taking a male goat. He was determined to find his brother. During the search, they came upon a hollow in a termite mound, dug out by an animal and used by Yoal as shelter.`,
      `“What is inside? If you are an animal, let us be friends; if you are a human being, let us be relatives. Come out of the hollow now.”`,
      `Yoal came out, and Koon recognized him. Koon slaughtered the goat. They spoke for a long time, and Koon urged his brother to return. Yoal explained his grievances and refused at first, but eventually agreed to go home with them.`,
    ],
  },
  {
    part: 'Part II',
    section: '7. The Brothers’ New Arrangement',
    paragraphs: [
      `After Yoal returned, Bulbek’s elder sons met to find a way for the younger brothers to live without continuing the conflict. Yoal did not want to live with Gaiker and Geah, whom he believed had supported each other instead of respecting him.`,
      `Koon proposed that Thior take Geah, Dung take Gaiker, and Koon himself live with Yoal. The arrangement separated the brothers whose relationship had become strained while keeping them connected as members of the same family.`,
      `The family branches remembered through this arrangement include Chie-Yoal in Chie-Kueth; Chieng-Gaiker in Chie-Dung, also called Chie-Guandong; and Chie-Chuol Geah in Chie-Buop Thior.`,
    ],
  },
  {
    part: 'Part III',
    section: '8. Nhial Dar Receives the White Bangle',
    paragraphs: [
      `Yoal lived with his nephew Dar Koon. Dar’s son, Nhial Dar, had reached adulthood, and his father gave him authorization to seek a wife.`,
      `In the Nuer culture of that time, a father who authorized his son to marry placed a white bangle on the young man’s hand. The bangle showed the village that his father had given him permission to seek marriage. The young man could approach a girl he loved, ask to marry her, and seek recommendations from relatives and neighbours. If she accepted, the marriage could proceed. If she refused, he would look for another woman, sometimes in another village.`,
      `Nhial Dar thought of his uncle Yoal, who remained unmarried while living with them. He called his father and said:`,
      `“Father, look! Uncle is here with us and is still unmarried. I think it would be good for him to marry and have his own room. I have decided to give my white bangle to Uncle Yoal.”`,
      `The room he referred to was a small house built for men. Unmarried youths used such rooms as their own places to stay. Married men could return to them at night, and young men sometimes used them to meet girls and speak with them while seeking relationships. The local name for this type of room has not yet been provided.`,
    ],
  },
  {
    part: 'Part III',
    section: '9. The Value of the White Bangle',
    paragraphs: [
      `Giving away a marriage bangle was rare. The bangle represented more than permission: marriage required cattle, and cattle could take years of work to acquire. Parents might farm a large field and buy one or two cows each year. Over time, the herd could grow.`,
      `Cattle could also be received through a daughter’s marriage. Another means of acquiring cattle was raiding, including raids involving the Murle, Dinka, or other Nuer groups. Raiding was dangerous, and those who took part risked being killed or killing others. It was never a certain way to obtain cattle.`,
      `A marriage could require approximately 30 to 50 cattle, as remembered in this account. Drought could last for several years and affect both cattle and farming. A family might not have a daughter or sister whose marriage could bring cattle, and raiding was too risky to depend on. For these reasons, the white bangle was not easily given away. Nhial Dar’s decision to give his bangle to Yoal was an unusual and meaningful act.`,
    ],
  },
  {
    part: 'Part III',
    section: '10. Yoal Marries and Terel Is Born',
    paragraphs: [
      `With Nhial Dar’s white bangle, Yoal was able to seek a wife and marry. He brought his wife, Kuol Yor, home. Afterward, she gave birth to a baby boy, whom Yoal named Terel.`,
      `The name recalled the place where Yoal had been found after leaving his family. The name is explained in two parts: Tet means “dig,” and Rel means “termite mound.” Together, the name refers to digging out from a termite mound—the place where Koon found Yoal and persuaded him to return.`,
      `Terel — Tet (“dig”) + Rel (“termite mound”): a name preserving the memory of Yoal’s shelter and return.`,
    ],
  },
  {
    part: 'Part IV',
    section: '11. The Descendants of Yoal and Koon',
    paragraphs: [
      `Yoal Bulbek married Kuol Yor. Their sons were Terel Yoal and Kumdum Yoal.`,
      `Koon, son of Bulbek Jiok (Lang) and Kuol Yuel, married Kuol Yuel. Their sons were Dar Koon and Kueth Koon. Dar Koon had a son named Nhial Dar.`,
      `Kueth Koon married Nyeduoth Jach. Their children were Penjang, Kuoth Kueth, and Thiecguath Kueth.`,
      `Penjang’s place in the household has a particular family history. Kueth’s wife brought the child into the household after the child’s father, named Kuen, did not marry her. This detail has not generally been discussed because of concern for the dignity of the people and families involved. It is preserved here discreetly, without adding further claims.`,
      `The branches associated with Chie-Kueth include Chie-Terel, Chie-Kuoth, and Chie-Penjang.`,
    ],
  },
  {
    part: 'Part IV',
    section: '12. Koon and the Community of Doma',
    paragraphs: [
      `Koon is remembered as the founding ancestor and ancestral father of the community described in this history. His line connects the earlier generations of Kiir and Jiok to the descendants associated with Doma.`,
      `The community is also known by the local expression “Cie~Nyalok Guer.” This name refers to the whole community, not Koon alone. It is associated with bravery and a strong response when the community is harmed or wronged. The expression should remain in its local form, with its precise meaning and spelling confirmed by speakers who know its usage.`,
      `Doma is the community’s present geographical home. Further details about its boundaries, neighbouring communities, and settlement history can be added as they are supplied.`,
    ],
  },
  {
    part: 'Part V',
    section: '13. Migration from Bentiu',
    paragraphs: [
      `The movement of Kueth Bulbek’s family took place after the major migration of the Eastern Jikany from Bentiu, during the time of Latjor Diyian and his wife Nyeguech, who was remembered for her spiritual power.`,
      `The Thiang Kiir section and Gaat-Kuon, also known as Ganguong, remained with their Jing, Chie-Reang. Gaa-Jiok moved southward. They reached Luakpiny, now known as Nasir, and other areas, where they settled. Those occupying the area included Gaat-Kena, represented by Dhool and Yoal.`,
      `Chie-Lang, also known as Gaat-Bulbek, crossed from the riverside at Buteng and continued southward as far as Kuerege.`,
      `Bulbek and Kena were brothers, and their father was Jiok Kiir. Their uncle, the younger brother of Jiok Kiir, was called Nyang Kiir. Their mother was remembered as Duaany Gega, although some elders named her Duaany Buol.`,
    ],
  },
  {
    part: 'Part V',
    section: '14. The Clan Elder and Spiritual Authority',
    paragraphs: [
      `In Nuer culture, people who share a common ancestor may have an elder who holds spiritual authority for their clan. When serious problems arise, people turn to this elder for intervention.`,
      `The problems may include poverty, cattle disease, human illness, crop disease—including problems affecting cereals and sorghum—heavy flooding, excessive rain, or difficulties that arise when settling in a new area. The elder intervenes and seeks help from the ancestors.`,
      `Depending on the seriousness of the event, a sacrifice may be offered: a cow, goat, sheep, or rooster. Other elders from different sections of the clan may be selected to participate. Together, they consider the event and the appropriate response.`,
    ],
  },
  {
    part: 'Part V',
    section: '15. Yut Chaam and the Udder of the Slaughtered Bull',
    paragraphs: [
      `During the settlement of Gaa-Jiok, also called Gaat-Majiok, along the Sobat River, the elder who held the clan’s spiritual authority was Yut Chaam of Gaat-Kena, specifically Chie-Nyelieth. He held the position of Guan-Muot.`,
      `In Nuer culture, the udder of a slaughtered cow was given to the elder who held the clan’s spiritual authority. It was considered an important and respected part of the ceremony. Women prepared it carefully, and two or three men would eat it with the dignitary elder.`,
      `Yut Chaam lived on the other side of the river, in a village some distance from the riverbank. When a ceremony was planned, one or two energetic young men were sent to inform him, explain the event, and provide the date. He could offer advice, agree to the arrangement, or choose a suitable time according to his activities. The young men would return and report his response.`,
      `When the bull was slaughtered, its udder was taken by Yut Chaam. This practice became a source of resentment among many people in Chie-Lang. They believed their own section had elders capable of holding authority and that they had grown large enough to manage their affairs independently.`,
      `The resentment remained largely unspoken. People expected their elders to respond, but the elders did not want to confront Yut Chaam and his people. They were also concerned about whether their own section could withstand a fight.`,
    ],
  },
  {
    part: 'Part V',
    section: '16. Jiokthiang Challenges His Uncle Both',
    paragraphs: [
      `A man from Chie-Lang named Jiokthiang grew tired of keeping his feelings inside. He confronted his uncle Both, one of the respected elders.`,
      `Jiokthiang: “Uncle Both.” Both: “Yes?” Jiokthiang: “Why are we afraid of Gaat-Kena? They come and take the udder of our slaughtered bull. Why? Are you unable to fight Yut Chaam?”`,
      `Both answered that he was able to confront Yut Chaam. When Jiokthiang asked why he did not, Both explained: “My nephew, it is not because I cannot fight him. I am concerned that you, my people, may not be able to fight his people.”`,
      `Jiokthiang did not accept this answer. He replied that if Both believed they could not confront the other section, then the people should be allowed to fight. He began looking for a reason to bring the matter to a head and told Both that they could slaughter a bull.`,
    ],
  },
  {
    part: 'Part V',
    section: '17. The Bull Is Slaughtered Without Yut Chaam',
    paragraphs: [
      `Jiokthiang proposed that they slaughter a bull and prepare its udder for Both. If Yut Chaam became angry, Both could confront him. If Yut Chaam’s people came to defend him, the people of Chie-Lang would stand with Both.`,
      `Both accepted. He went into the bush and cut a tree branch, shaping it into a fighting stick known in Nuer as Nuar. He prepared it carefully and placed it in freshly gathered cow dung for six days to strengthen it. He also sharpened his spears.`,
      `When his preparations were complete, Both sent young men to invite Yut Chaam. He instructed them to deliver a simple message: “Tell him to come tomorrow. The bull will be slaughtered.”`,
      `Yut Chaam was surprised when he received the message. He wondered why Both had announced the event and set the date without consulting him. He suspected there was a reason behind the unusual invitation.`,
      `When Yut Chaam arrived on the appointed day, he discovered that the bull had already been slaughtered in his absence—a situation that had never happened before. He asked how the ceremony had proceeded and requested the udder. He was told that it had already been cooked and eaten.`,
    ],
  },
  {
    part: 'Part V',
    section: '18. The Fighting Between Gaat-Bulbek and Gaat-Kena',
    paragraphs: [
      `Yut Chaam became angry. The disagreement turned into a fight between him and Both, and their people joined. The conflict spread between Gaat-Kena and Gaat-Bulbek.`,
      `The fighting intensified and continued. One side would defeat the other, and then the defeated side would return and overcome its opponents. The fighting moved back and forth, with neither side remaining victorious throughout.`,
      `In Nuer culture, people were reluctant to kill a person regarded as a real son, known as Diel, whose ancestry followed the male line. When such a person was captured by opponents, they might recognize him and let him go, telling him that no one would harm him.`,
      `As Gaat-Bulbek gained the advantage and defeated Gaat-Kena, a man named Gach Bil was captured. Different groups of fighters came upon him. When they recognized him, they left him unharmed. Another group found him and also allowed him to go.`,
      `Later, another team arrived. One man in that group pierced Gach Bil in the back with a spear and killed him.`,
    ],
  },
  {
    part: 'Part V',
    section: '19. The Song for Gach Bil and the Separation',
    paragraphs: [
      `“Gach Bilrial, bi diit ji cam, kuic ney ji nak.”`,
      `The words were explained approximately as: “Gach Bilrial, your flesh will be eaten by birds; we did not intend to kill you.”`,
      `The song recalled the circumstances of Gach Bil’s death and the fact that earlier groups had recognized and spared him. Gaat-Bulbek did not want to reveal the identity of the person who had killed him.`,
      `The death of Gach Bil and the refusal to disclose the perpetrator contributed to the separation of Gaat-Majiok. The conflict had damaged the relationship between Gaat-Bulbek and Gaat-Kena, and the killing left a lasting division.`,
      `After these events, Gaat-Bulbek migrated northward from Jerwang, continuing through to Yuolkot and Sulup. This movement marked another stage in the history of Kueth Bulbek and his people.`,
    ],
  },
  {
    part: 'Family Lineage',
    section: 'Family Lineage at a Glance',
    paragraphs: [
      `This chart records the relationships supplied so far. Unconfirmed relationships are not filled in. Kiir had sons recorded as Thiang Kiir; Jiok, whose son Bulbek Jiok (Lang) had sons Thior, Dung, and Koon (mother: Kuol Yuel), and Ken; Ngang Kiir (Gaguang Kiir; mother Duany); and Kun Kiir (Gaguong).`,
      `Koon’s descendants recorded here are Dar Koon, whose son was Nhial Dar, and Kueth Koon, who married Nyeduoth Jach. Their children were Penjang, Kuoth Kueth, and Thiecguath Kueth.`,
      `Bulbek Jiok (Lang) and Nyannguoth are recorded as parents of Yoal, Gaiker, and Geah. Yoal married Kuol Yor and had Terel Yoal and Kumdum Yoal.`,
      `Some family links and maternal relationships remain to be confirmed with elders. The family names and branches should be checked carefully before the final publication.`,
    ],
  },
  {
    part: 'Part VI',
    section: '20. Doma Payam and Its Identity',
    paragraphs: [
      `Doma Payam is one of the administrative areas of Ulang County in Upper Nile State, Republic of South Sudan. It is predominantly inhabited by Chie-Kueth, the people of Kueth, whose ancestral identity is traced through Kueth Bulbek, traditionally known as Lang.`,
      `Doma is remembered within the community as the first Payam of Ulang County. Its three principal traditional sections are Chie-Terel, Chie-Kuoth, and Chie-Panjang. These sections are important components of Doma's traditional social organization and collective identity.`,
    ],
  },
  {
    part: 'Part VI',
    section: '21. Location and Boundaries',
    paragraphs: [
      `Doma Payam is in northeastern South Sudan within Ulang County, Upper Nile State. An available administrative geographical dataset gives approximate coordinates of 8.975 degrees north and 32.642 degrees east.`,
      `Doma is in the Sobat River basin, an environment of river systems, lowland plains, seasonal wetlands and grasslands. Its neighbouring or associated areas include Nasir County, Nyirol County across the river in Jonglei State, and Baliet County.`,
      `The precise demarcation of Payam boundaries should be confirmed through official administrative maps, government records and consultation with elders from the respective communities.`,
    ],
  },
  {
    part: 'Part VI',
    section: '22. Administrative Development of Ulang County',
    paragraphs: [
      `Ulang County was formerly administered as a sub-district under Nasir District during the colonial period, with administrative origins believed to date back to approximately the 1930s. Before 2005, Ulang was administratively associated with Nasir County and became an independent county in 2005 during South Sudan's post-Comprehensive Peace Agreement transformation.`,
      `South Sudanese researcher Kor Chop Leek identified Duer Tut Duer as Ulang County's first commissioner in research published in February 2024.`,
      `The administrative structure of Ulang County lists eight Payams: Doma, Ying, Barmach, Nyangore, Yomding, Kuich, Kurmuot 1 and Kurmuot 2. Ulang Town is the county headquarters, overlooking the Sobat River.`,
      `Administrative classifications have changed through state restructuring and local or humanitarian remapping, so a Payam list should be identified by the period and official source.`,
    ],
  },
  {
    part: 'Part VI',
    section: '23. Population in the 2008 Census',
    paragraphs: [
      `The Fifth Sudan Population and Housing Census of 2008 recorded Doma Payam's population as 19,075 people: 11,160 male and 7,915 female, across 2,820 households.`,
      `For comparison, the 2008 census recorded Kurmuot at 28,539, Ulang at 18,810, Yomding at 18,620, and a Ulang County total of 85,044. These figures are historical references and should not be treated as the present population.`,
      `Migration, displacement, natural population growth and later changes may have significantly altered Doma's current population. Updated assessments and community surveys would be needed for a current estimate.`,
    ],
  },
  {
    part: 'Part VI',
    section: '24. Natural Environment and Livelihoods',
    paragraphs: [
      `Doma's environment includes lowland plains, seasonal wetlands and swamps, grasslands, forest vegetation, rivers and flood-prone areas. The Sobat River supports fishing, transportation and broader livelihoods in the wider region.`,
      `Traditional livelihoods in Ulang include cattle keeping, crop cultivation, fishing and gathering natural resources. Maize and sorghum are among the crops cultivated in the region. These activities contribute to household food security and the local economy.`,
      `A complete Doma economic history would examine how the community uses its natural resources, adapts to seasonal flooding and drought, develops agriculture, maintains livestock and supports commercial activity.`,
    ],
  },
  {
    part: 'Part VI',
    section: '25. Traditional Leadership and Governance',
    paragraphs: [
      `Traditional leadership has represented communities, resolved disputes, applied customary law and maintained relations with neighbouring communities and formal government. A complete history of Doma should document founding ancestors, traditional chiefs, head chiefs, successive community leaders, Payam administrators, boma leaders, youth and women's leaders, political representatives and notable public servants.`,
      `A complete independently verified list of Doma's traditional chiefs and successive Payam administrators is not established by the available public records. Names, positions and periods of service should be confirmed through elders, community records and relevant administrative institutions rather than guessed.`,
    ],
  },
  {
    part: 'Part VI',
    section: '26. Historical Challenges and Development',
    paragraphs: [
      `Ulang County history has been shaped by political instability, displacement, communal disagreements and environmental challenges, including flooding, pressure on livelihoods and limitations in public services. Peacebuilding and reconciliation initiatives remain important to peaceful coexistence among neighbouring communities.`,
      `Community development priorities include education, healthcare, livestock management, agriculture, fishing, commercial activity, reconciliation, infrastructure and public development. The contributions of Doma sons and daughters in South Sudan and in the diaspora are also important to the community's future.`,
    ],
  },
  {
    part: 'Part VI',
    section: '27. Historical Sources for Doma',
    paragraphs: [
      `Reliable Doma history should use official government records, historical publications, population statistics, geographical documents and oral accounts from elders. Useful starting sources include the Fifth Sudan Population and Housing Census of 2008, the Conflict Sensitivity Resource Facility Ulang County profile, Kor Chop Leek's 2024 Ulang County historical research, OCHA's Ulang County reference map published in March 2020, and the Republic of South Sudan National Elections Commission: https://nec.gov.ss/en`,
      `Published records should be supplemented by interviews with elders, traditional leaders, former administrators, educators and knowledgeable Doma community members. Names of witnesses and approximate dates should be preserved where possible.`,
    ],
  },
  {
    part: 'Part VI',
    section: '28. Areas Still Requiring Documentation',
    paragraphs: [
      `Further work is needed to establish the origin and historical meaning of the name Doma, the complete ancestry of Kueth Bulbek (Lang), the detailed histories of Chie-Terel, Chie-Kuoth and Chie-Panjang, village and settlement histories, precise boundaries, traditional chief succession, local government administration, education, healthcare and the contributions of notable Doma people.`,
      `These subjects should be investigated through elder interviews, community records and relevant institutions. Oral accounts should be carefully distinguished from facts supported by independent records.`,
    ],
  },
  {
    part: 'Part VII',
    section: '29. Ulang County Historical Journey',
    paragraphs: [
      `A February 29, 2024 historical reflection by Kor Chop Leek describes Ulang as a sub-district under Nasir District during the British Condominium period, believed to have been established around the 1930s. Ulang became an independent county in 2005 under the Comprehensive Peace Agreement and the formation of the Government of Southern Sudan.`,
      `The reflection identifies Duer Tut Duer as Ulang County's first commissioner. It also names David B. Minydet, James Duer Chuol, Peter Chuol Biel Badeng and Gatkuoth Biem as later commissioners before the December 2013 crisis, while noting that community and administrative sources should be cross-checked.`,
    ],
  },
  {
    part: 'Part VII',
    section: '30. Ulang Geography and Landscape',
    paragraphs: [
      `Ulang County is along the Sobat corridor in northeastern Upper Nile State, bordering Ethiopia to the east and Nasir, Akoba, Nyirol and Baliet areas in the wider county network. One account gives its area as approximately 4,827 square kilometres and records a 2008 county population above 80,000, with UNOCHA 2022 projection information indicating more than 121,922 people.`,
      `The physical landscape is flat and predominantly lowland, with grasslands, savannah, acacia and other forests, marshes and seasonal swamps. The Sobat River is formed by the Gilo, Akobo and Baro rivers and flows through Nasir and Ulang toward Baliet and the White Nile.`,
      `Wildlife described in the reflection includes elephants, giraffes, buffaloes, antelopes and predators. Natural resources mentioned include wildlife, timber and potential mineral and oil reserves. These ecological and population figures are historical estimates and require updated verification.`,
    ],
  },
  {
    part: 'Part VII',
    section: '31. Ulang Payams and Administrative Structure',
    paragraphs: [
      `Ulang County has eight Payams: Doma, Ying, Barmach, Nyangore, Yomding, Kuich, Kurmuot 1 and Kurmuot 2. Ulang Town is the county headquarters and central hub along the Sobat River.`,
      `Administrative classifications may also change through official restructuring or updated government and humanitarian mapping.`,
      `The reflection also records a period during and after the 2013 conflict when Ulang was temporarily divided into separate administrative units. These included Doma, Ulang, Yomding and Kewer or Kurmuot in different government and opposition arrangements. Such wartime classifications should not be confused with the stable peacetime Payam structure.`,
    ],
  },
  {
    part: 'Part VII',
    section: '32. Jikany Migration and Settlement',
    paragraphs: [
      `The reflection describes Eastern Jikany migration from the Western Jikany country near present-day Guit County and Bentiu. It records migration across Wath-Yokah and Wath-Ngook routes during the eighteenth and nineteenth centuries and identifies the Jikany expansion into the Sobat and Pibor valleys.`,
      `Latjor Dinyian is presented as a major leader of Jikany migration, with Nyaguec as a diviner and adviser in the migration tradition. Jikany migrants reached Malou, Parial and later the Sobat area, while Lou, Gawar and Gajaak branches followed separate or related migration paths.`,
      `The text credits Professor Gabriel Giet Jal's migration research as an important historical reference. Migration accounts rely heavily on oral tradition and should be read alongside later scholarship and independent records.`,
    ],
  },
  {
    part: 'Part VII',
    section: '33. Chie-Lang Lineage and Doma Branches',
    paragraphs: [
      `The reflection places Chie-Lang within the larger Gajiok sub-clan of Eastern Jikany Nuer. Chie-Lang means the descendants of Bulbek, whose nickname Lang referred to the color of a beloved ox.`,
      `Bulbek's recorded sons include Dung, Thior, Koon or Kon, Gey or Geah, Gaiker and Yoal. Kueth Kon Lang Bulbek is identified as the grandfather of Chiengkueth, associated with Doma, Mahn, Nyeyin and Lony Deng Yuel. Yoal Bulbek was called Tetrel and formed Cie-Tetrel, while Gaiker is associated with Cie-Guandong.`,
      `The lineage also describes Dung and Thior, their descendants, and the formation of Cie-Kor, Cie-Both, Cie-Korway, Cie-Guandong, Cie-Ngon, Cie-Buop and Cie-Walok sections. Some exact relationships and date claims remain to be verified through elders and independent documents.`,
    ],
  },
  {
    part: 'Part VII',
    section: '34. Livelihoods and Seasons',
    paragraphs: [
      `Ulang communities practice cattle keeping, farming, fishing and local trading. The annual dry-season cattle movement, called the toic or toich season, usually begins in late December or January as elders send young people and cattle toward riversides and wetlands while remaining family and village duties continue.`,
      `The main seasonal reasons are access to water, grazing for cattle and fishing. In the toich, families may live in grass and reed shelters, while farming resumes around villages during spring and autumn. Crops include sorghum, maize, groundnuts, okra, tomatoes, pumpkins and water melons.`,
      `Fishing methods described in the reflection include nets, hooks and traditional spears, hooks and other fishing equipment. Cattle remain important for bridewealth, compensation, rituals and trade, while fish, grain and wild resources support household livelihoods.`,
    ],
  },
  {
    part: 'Part VII',
    section: '35. Traditional Chieftaincy in Chie-Lang',
    paragraphs: [
      `The reflection describes Chie-Lang chieftaincy as a transparent traditional process in which community members publicly stand behind a candidate and representatives count supporters. Winners and losers are described as acknowledging the result before their communities.`,
      `Nuer traditional titles mentioned include Head-Chief, Paramount Chief, Executive Chief, Sub-Chief, Bok, Khar, Gattuot, Naye and Garwiey. Chiefs resolve marriages and disputes involving theft, killing, compensation, rape, incest, communal conflict and revenge, and they support leadership transitions and relations with neighbours.`,
      `The reflection records a large present-day number of Chie-Lang traditional leaders, including 29 Head-Chiefs, 21 Executive Chiefs and 63 Sub-Chiefs, but says exact lists and periods of service need community verification. Diew Gai Kuei is identified as the first Head-Chief, with Moyong Chuol Pinyin as deputy.`,
    ],
  },
  {
    part: 'Part VII',
    section: '36. Education, Health and Infrastructure',
    paragraphs: [
      `Ulang's historical infrastructure included Ulang Hospital, government offices, a market, Ulang Primary School and primary and secondary institutions. Ulang Primary Healthcare Center is described as the county's only secondary referral facility, with local and international health agencies supporting nutrition, primary care and referral services.`,
      `The reflection records Ulang's only secondary school as Jioge Secondary School and eight payam-level concrete primary schools, with additional semi-structured and under-tree schools across 52 primary-school locations.`,
      `Major infrastructure challenges include poor road networks, insecurity, limited river transport reliability, difficult access to distant markets and the absence of a safe strategic airstrip. A short runway near Ulang Town is described as close to homes and a school, creating risks for learners and passengers.`,
    ],
  },
  {
    part: 'Part VIII',
    section: '37. OCHA Ulang County Reference Map',
    paragraphs: [
      `The UN OCHA Ulang County reference map, created in March 2020 with code SS-7109, identifies Ulang in Upper Nile State and shows Doma, Yomding, Nyangore, Kurmot or Kurmuot and Ying as major settlements and administrative areas. The map places Ulang Town near the county centre, Doma to the north-west, Yomding to the north-east and Kurmot toward the southern area.`,
      `Named locations visible on the Doma and Ulang map include Lonydengyueel, Miau, Akot, Yakwach, Kwainchekthuan, Nyangwath, Kulor, Wuga, Duma, Farial, Ulang, Padwil, Malwal, Muttiang, Nyanding, Nyangore, Wargan, Bukteng, Makak, Padeah, Biel, Jwoia, Yomding and Luakpiny/Nasir.`,
      `The map shows Luakpiny/Nasir to the east, Nyirol and Jonglei to the west and south-west, Akobo in Jonglei, Baliet in Upper Nile and Ethiopia to the east. It marks international, state, county and undetermined boundaries, country and county capitals, principal towns, secondary towns, villages, roads and major rivers.`,
      `The map explicitly states that its boundaries and names do not imply official endorsement or acceptance. It also records that the final boundary between Sudan and South Sudan and the final status of Abyei had not been determined at the time of publication.`,
      `Source: UN OCHA South Sudan, Ulang County reference map, March 2020, code SS-7109.`,
    ],
  },
  {
    part: 'Part VIII',
    section: '38. Doma Area Locations on the Reference Map',
    paragraphs: [
      `On the March 2020 OCHA reference map, Doma appears in the northern or north-western part of Ulang County, close to Baliet and Nasir/Luakpiny routes. Lonydengyueel and Miau are nearby named settlements on the Doma side of the county.`,
      `The map also identifies Nyangore, Yomding and surrounding villages in the larger Ulang administrative area. Many locality spellings vary between community usage and map labels, and names should be confirmed by residents and relevant administrative records.`,
      `The OCHA map is a geographical reference only, not a source that establishes Doma's complete traditional, cultural or genealogy boundaries. It should be used together with official administrative records and local consultation.`,
    ],
  },
  {
    part: 'Closing',
    section: 'A History Still Being Gathered',
    paragraphs: [
      `The history recorded here follows the family from Kiir and Jiok through Bulbek Jiok (Lang), Koon, Yoal, and their descendants. It also preserves the memories of marriage customs, family responsibility, migration, spiritual authority, conflict, and separation.`,
      `These events are not only names and movements. They are part of the inherited memory through which families understand their relationships and their place in the community. As further history is gathered from elders and family members, the manuscript can be expanded while preserving the names, events, and meanings that have been passed down.`,
      `The work of recording this history continues.`,
    ],
  },
]

const records = sections.flatMap((section) => section.paragraphs.map((text) => ({
  part: section.part,
  section: section.section,
  text,
})))

function formatHistoryAnswer(matches) {
  const passages = matches.map((record) =>
    `${record.part}, Section ${record.section}\n“${record.text}”`
  )

  return `The History of Koon and the Community of Doma — Working Manuscript\n\n` +
    `${passages.join('\n\n')}\n\n` +
    `This is a continuing manuscript; uncertain relationships and interpretations remain unconfirmed.`
}

function findHistoryAnswer(query) {
  const partAndSection = query.match(/\bpart\s+(i{1,3}|iv|v)\b[\s,:-]*(?:section\s*)?(\d{1,2})\b/i)
  let matches

  if (partAndSection) {
    const part = `Part ${partAndSection[1].toUpperCase()}`
    matches = records.filter((record) =>
      record.part === part && record.section.startsWith(`${partAndSection[2]}.`)
    )
  } else {
    const explicitSection = query.match(/\bsection\s+(\d{1,2})\b/i)
    if (explicitSection) {
      matches = records.filter((record) => record.section.startsWith(`${explicitSection[1]}.`))
    } else {
      matches = findTextMatches(query, records.filter((record) => record.part !== 'Introduction'), 2)
    }
  }

  return matches?.length ? formatHistoryAnswer(matches.slice(0, 2)) : null
}

module.exports = { findHistoryAnswer }
