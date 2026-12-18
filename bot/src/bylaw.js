'use strict'

const { findTextMatches, tokenize, ignoredTerms } = require('./knowledge-search')

const clauses = [
  { part: 'Acknowledgement and Thanksgiving', subarticle: 'Acknowledgement', verse: 1, text: `We, the Executive Board and Committee of Doma Global Youth, express our sincere gratitude and thanksgiving to the Almighty Father, the Omnipotent, for guiding us through the process of crafting our bylaws /constitution.` },
  { part: 'Acknowledgement and Thanksgiving', subarticle: 'Acknowledgement', verse: 2, text: `We offer our heartfelt appreciation to each and every member of our community who has contributed their respect, enthusiasm, and aspirations towards the amendment and refinement of our bylaws. Your active participation and collective efforts have been invaluable in shaping the foundations of our organization, Doma Global Youth.` },
  { part: 'Acknowledgement and Thanksgiving', subarticle: 'Acknowledgement', verse: 3, text: `It is with great pride and a deep sense of purpose that we present this constitution, which reflects the shared vision and values of our community. This document will serve as the guiding light for our organization, ensuring that we remain true to our mission and continue to make a positive impact on the lives of our members and the communities we serve.` },
  { part: 'Acknowledgement and Thanksgiving', subarticle: 'Acknowledgement', verse: 4, text: `We express our gratitude to the Almighty for His blessings and guidance, and we pledge to uphold the principles enshrined in this constitution as we forge ahead, united in our commitment to the betterment of Doma Global Youth.` },
  { part: 'Part One', subarticle: '1.1 Doma Global Youth', verse: 1, text: `Doma Global Youth is an organization that brings together young people from around the globe who share a common connection to the town of Doma. The name "Doma" refers to the name of our town, while "Global" represents the diverse locations where our members reside. The term "Youth" encapsulates the demographic of our organization, which is comprised of young individuals who are united in their efforts to support and uplift Doma community.` },
  { part: 'Part One', subarticle: '1.1 Doma Global Youth', verse: 2, text: `Doma Global Youth was officially formed on July 14, 2023, with the mission of fostering unity, collaboration, and community development among the youth of Doma, regardless of their geographic location. Our organization serves as a platform for young people from all corners of the world to connect, share ideas, and work together towards the betterment of our shared hometown.` },
  { part: 'Part One', subarticle: '1.1 Doma Global Youth', verse: 3, text: `Through various initiatives, programs, and community-driven projects, Doma Global Youth strive to empower the youth, preserve the rich cultural heritage of Doma, and contribute to the overall well-being and progress of our local community. We are committed to being a driving force for positive change and to leaving a lasting impact on the lives of our members and the broader Doma community.` },

  { article: 'Article 1', subarticle: '1.0.1 Mission', verse: 1, text: `The mission of Doma Global Youth is to empower and unite the youth of the Doma community, fostering a sense of belonging, mutual understanding, and a shared commitment to the betterment of our hometown. We strive to be a driving force for positive change, amplifying the voices of young people and ensuring that their diverse perspectives and aspirations are at the forefront of our collective efforts. It's also a way that youth can know themselves better through their forum named Doma Global Youth Channel.` },
  { article: 'Article 1', subarticle: '1.0.2 Vision', verse: 1, text: `Doma Global Youth envisions a future where the youth of our community are actively engaged, empowered, and celebrated as agents of change. We aspire to create a world where the challenges and conflicts that have historically divided our community are overcome through open dialogue, mutual respect, and a steadfast commitment to unity and progress. The Doma Global Youth Channel will serve as a platform for our members to connect, share their stories, and foster a deeper understanding of their own identity and the broader Doma community.` },
  { article: 'Article 1', subarticle: '1.1.1 Objectives', verse: 1, text: `To bridges the gap between the youth Doma community, fostering a sense of belonging and collective identity.` },
  { article: 'Article 1', subarticle: '1.1.1 Objectives', verse: 2, text: `To address and resolve the conflicts and divisions that have historically existed within our community, working towards lasting reconciliation and harmony.` },
  { article: 'Article 1', subarticle: '1.1.1 Objectives', verse: 3, text: `To empower the youth of Doma to become active participants in the decision-making processes that shape the future of our hometown.` },
  { article: 'Article 1', subarticle: '1.1.1 Objectives', verse: 4, text: `To facilitate the exchange of ideas, knowledge, and best practices among Doma youth, thereby promoting personal and professional growth.` },
  { article: 'Article 1', subarticle: '1.1.1 Objectives', verse: 5, text: `To organize and implement community-driven initiatives, projects, and programs that contribute to the social, economic, and cultural development of Doma.` },
  { article: 'Article 1', subarticle: '1.1.1 Objectives', verse: 6, text: `To establish the Doma Global Youth Channel as a platform for our members to connect, share their stories, and deepen their understanding of their own identity and the broader Doma community.` },
  { article: 'Article 1', subarticle: '1.1.1 Objectives', verse: 7, text: `By working towards these objectives, Doma Global Youth is committed to uniting the youth of our community, transcending past divisions, and creating a future where the spirit of Doma shines brighter than ever before.` },

  { article: 'Article 2', subarticle: '2.0.1 Executive Board', verse: 1, text: `The Executive Board of Doma Global Youth consist of five members: Chairperson; Deputy Chairperson; Secretary; Treasurer; Chief of Engagement/Information officer.` },
  { article: 'Article 2', subarticle: '2.0.2 Board of Committees', verse: 1, text: `The Board of Committees of Doma Global Youth consist of four members: Head of Committee; Deputy Head of Committee; Secretary; Deputy Secretary.` },

  { article: 'Article 3', subarticle: '3.1.1 Chairperson', verse: 1, text: `Provides overall leadership and strategic direction for the organization.` },
  { article: 'Article 3', subarticle: '3.1.1 Chairperson', verse: 2, text: `Chairs of all Executive Board and general meetings.` },
  { article: 'Article 3', subarticle: '3.1.1 Chairperson', verse: 3, text: `Represents Doma Global Youth in external engagements and partnerships.` },
  { article: 'Article 3', subarticle: '3.1.1 Chairperson', verse: 4, text: `Oversees the implementation of the organization's mission, vision, and objectives.` },
  { article: 'Article 3', subarticle: '3.1.2 Deputy Chairperson', verse: 1, text: `Assists the Chairperson in providing leadership and strategic guidance.` },
  { article: 'Article 3', subarticle: '3.1.2 Deputy Chairperson', verse: 2, text: `Assumes the responsibilities of the Chairperson in his/her absence.` },
  { article: 'Article 3', subarticle: '3.1.2 Deputy Chairperson', verse: 3, text: `Serves as a liaison between the Executive Board and the Board of Committees.` },
  { article: 'Article 3', subarticle: '3.1.2 Deputy Chairperson', verse: 4, text: `Coordinates the activities of the various committees and working groups.` },
  { article: 'Article 3', subarticle: '3.1.3 Secretary', verse: 1, text: `Maintains accurate records of all Executive Board and general meetings.` },
  { article: 'Article 3', subarticle: '3.1.3 Secretary', verse: 2, text: `Handles all official correspondence and communication on behalf of the organization.` },
  { article: 'Article 3', subarticle: '3.1.3 Secretary', verse: 3, text: `Ensures compliance with the organization's bylaws and regulations.` },
  { article: 'Article 3', subarticle: '3.1.3 Secretary', verse: 4, text: `Coordinates the preparation and distribution of meeting agendas and minutes.` },
  { article: 'Article 3', subarticle: '3.1.4 Treasurer', verse: 1, text: `Oversees the financial management of the organization.` },
  { article: 'Article 3', subarticle: '3.1.4 Treasurer', verse: 2, text: `Prepares and presents financial reports to the Executive Board and members.` },
  { article: 'Article 3', subarticle: '3.1.4 Treasurer', verse: 3, text: `Manages the organization's bank accounts and ensures proper financial controls.` },
  { article: 'Article 3', subarticle: '3.1.4 Treasurer', verse: 4, text: `Develops and monitors the annual budget in collaboration with the Executive Board.` },
  { article: 'Article 3', subarticle: '3.1.5 Information Officer', verse: 1, text: `Responsible for collecting, preparing, and disseminating accurate and timely information to members and the public.` },
  { article: 'Article 3', subarticle: '3.1.5 Information Officer', verse: 2, text: `Coordinates the organization's official communication, announcements, and information-sharing activities.` },
  { article: 'Article 3', subarticle: '3.1.5 Information Officer', verse: 3, text: `Prepares and publishes news, reports, notices, and public statements on behalf of the organization.` },
  { article: 'Article 3', subarticle: '3.1.5 Information Officer', verse: 4, text: `Ensures the Doma Global Youth Channel serves as an effective platform for sharing official information and updates.` },
  { article: 'Article 3', subarticle: '3.1.5 Information Officer', verse: 5, text: `Ensures the Doma Global Youth Channel serves as an effective platform for member engagement and participation.` },
  { article: 'Article 3', subarticle: '3.2.1 Head of Committee', verse: 1, text: `Leads and oversees the activities of the committee or working group and ensures they are aligned with the organization's mission.` },
  { article: 'Article 3', subarticle: '3.2.1 Head of Committee', verse: 2, text: `Ensures the committee and executive board's goals and objectives are aligned with the organization's mission.` },
  { article: 'Article 3', subarticle: '3.2.1 Head of Committee', verse: 3, text: `Coordinates the efforts of the committee members and reports to the Executive Board.` },
  { article: 'Article 3', subarticle: '3.2.2 Deputy Head of Committee', verse: 1, text: `Supports the Head of Committee in leading the committee's activities.` },
  { article: 'Article 3', subarticle: '3.2.2 Deputy Head of Committee', verse: 2, text: `Assumes the responsibilities of the Head of Committee in his/her absence.` },
  { article: 'Article 3', subarticle: '3.2.2 Deputy Head of Committee', verse: 3, text: `Assists in coordinating the committee's work and providing updates to the Executive Board.` },
  { article: 'Article 3', subarticle: '3.2.3 Committee Secretary', verse: 1, text: `Records minutes of the committee meetings and distributes them to members.` },
  { article: 'Article 3', subarticle: '3.2.3 Committee Secretary', verse: 2, text: `Manages the committee's documentation and ensures proper record-keeping.` },
  { article: 'Article 3', subarticle: '3.2.3 Committee Secretary', verse: 3, text: `Facilitates communication between the committee and the Executive Board.` },
  { article: 'Article 3', subarticle: '3.2.4 Deputy Secretary', verse: 1, text: `Supports the Secretary in their duties and responsibilities.` },
  { article: 'Article 3', subarticle: '3.2.4 Deputy Secretary', verse: 2, text: `Assists in the maintenance of the committee's records and documentation.` },
  { article: 'Article 3', subarticle: '3.2.4 Deputy Secretary', verse: 3, text: `Ensures the smooth flow of communication between the committee and the Executive Board.` },

  { article: 'Article 4', subarticle: '4.0.1 Individual Member Rights', verse: 1, text: `Participate in the general meetings and activities organized by Doma Global Youth, either through online or physically.` },
  { article: 'Article 4', subarticle: '4.0.1 Individual Member Rights', verse: 2, text: `Express their views, opinions, and ideas during the decision-making process.` },
  { article: 'Article 4', subarticle: '4.0.1 Individual Member Rights', verse: 3, text: `Access information about the organization's activities, finances, and governance.` },
  { article: 'Article 4', subarticle: '4.0.1 Individual Member Rights', verse: 4, text: `Propose initiatives, projects, or changes that align with the organization's mission and objectives.` },
  { article: 'Article 4', subarticle: '4.0.1 Individual Member Rights', verse: 5, text: `Receive regular updates and communications from the organization.` },
  { article: 'Article 4', subarticle: '4.0.1 Individual Member Rights', verse: 6, text: `Vote in the elections/nomination for the Executive Board.` },
  { article: 'Article 4', subarticle: '4.0.1 Individual Member Rights', verse: 7, text: `Serve on the Executive Board or Board of Committees, subject to the organization's bylaws and regulations.` },
  { article: 'Article 4', subarticle: '4.0.2 Group Member Rights', verse: 1, text: `Collectively advocate for the interests and concerns of the Doma youth community.` },
  { article: 'Article 4', subarticle: '4.0.2 Group Member Rights', verse: 2, text: `Collaborate with the organization's leadership to shape the strategic direction and priorities.` },
  { article: 'Article 4', subarticle: '4.0.2 Group Member Rights', verse: 3, text: `Participate in the development and implementation of programs, events, and initiatives.` },
  { article: 'Article 4', subarticle: '4.0.2 Group Member Rights', verse: 4, text: `Provide feedback and suggestions for improving the organization's services and support.` },
  { article: 'Article 4', subarticle: '4.0.2 Group Member Rights', verse: 5, text: `Engage in peer-to-peer learning and knowledge-sharing activities.` },
  { article: 'Article 4', subarticle: '4.0.2 Group Member Rights', verse: 6, text: `Organize and participate in community-driven projects and campaigns.` },
  { article: 'Article 4', subarticle: '4.0.2 Group Member Rights', verse: 7, text: `Leverage the organization's resources and networks to amplify the voices and needs of the Doma youth.` },

  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 1, text: `Elections for Doma Global Youth representatives will be conducted online via a secure online voting platform, as members are located around the globe.` },
  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 2, text: `The election period will be open for 2-3 months prior to the election date to allow candidates time to prepare and submit their candidacy.` },
  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 3, text: `Candidates must submit a formal letter of intent and a candidate profile outlining their objectives and qualifications aligned with the goals of Doma Global Youth.` },
  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 4, text: `Candidates are prohibited from mobilizing support by discriminating against or insulting other candidates or the community. Evidence of such actions will result in the candidate being disqualified.` },
  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 5, text: `If a candidate has a serious concern arise during the election process; they can submit a letter to the Electoral Committee within 24 hours, and the Committee will evaluate the issue and may choose to extend the election for up to 2 additional days to address it.` },
  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 6, text: `Candidates who fail during an election but do not insult or disparage the Electoral Committee may run again in future elections. They have the right to continually attempt to be elected until they succeed or choose to withdraw.` },
  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 7, text: `Candidates who fail an election and are found to have insulted or disparaged the Electoral Committee will be barred from the next election, unless they submit a letter of apology that is accepted by the Committee.` },
  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 8, text: `Candidates who fail an election can write a message of acceptance and support for the winning candidates, wishing them well in their leadership roles.` },
  { article: 'Article 5', subarticle: '5.0.1 Election Process', verse: 9, text: `The winner of the election will be announced publicly to the Doma Global Youth community.` },
  { article: 'Article 5', subarticle: '5.0.2 Electoral Committee and Oversight', verse: 1, text: `An Independent Electoral Committee (IEC) will be responsible for overseeing the entire election process, from accepting candidacy submissions to tallying votes and announcing results.` },
  { article: 'Article 5', subarticle: '5.0.2 Electoral Committee and Oversight', verse: 2, text: `The Electoral Committee must remain impartial and avoid any actions or decisions that could be perceived as playing favorites or discriminating against any candidates.` },
  { article: 'Article 5', subarticle: '5.0.2 Electoral Committee and Oversight', verse: 3, text: `If the Electoral Committee is found to be acting in a biased or discriminatory manner, the members responsible will be immediately removed and replaced.` },
  { article: 'Article 5', subarticle: '5.0.2 Electoral Committee and Oversight', verse: 4, text: `During the election period, if there are any allegations of voter intimidation, ballot tampering, or other irregularities, the Electoral Committee will investigate and take appropriate corrective action, which may include extending the election timeline.` },
  { article: 'Article 5', subarticle: '5.0.3 Nomination of Board of Committee', verse: 1, text: `The Board of Committee will be nominated by the Executive Board immediately after the election process.` },
  { article: 'Article 5', subarticle: '5.0.3 Nomination of Board of Committee', verse: 2, text: `The Executive Board will carefully review and select 4 members for the Board of Committee, regardless of any personal relationships such as friends, siblings, or relatives.` },
  { article: 'Article 5', subarticle: '5.0.3 Nomination of Board of Committee', verse: 3, text: `The selection of the Board of Committee members will be based solely on their qualifications, ability to work towards the objectives of Doma Global Youth, and commitment to the organization's mission.` },
  { article: 'Article 5', subarticle: '5.0.4 Commitment to Free and Fair Elections', verse: 1, text: `Doma Global Youth is committed to ensuring that all elections are conducted in a free, fair, and transparent manner. We believe that a democratic and inclusive election process is essential for the organization to effectively represent the interests of the Doma community.` },
  { article: 'Article 5', subarticle: '5.0.4 Commitment to Free and Fair Elections', verse: 2, text: `Any attempts to undermine the integrity of our elections will be swiftly addressed and remedied.` },
  { article: 'Article 5', subarticle: '5.0.5 Languages to be used', verse: 1, text: `English language: Many Doma youth are proficient in English and it's accessible for communication and documentation.` },
  { article: 'Article 5', subarticle: '5.0.5 Languages to be used', verse: 2, text: `Nuer language, as our mother tongue, will also be utilized to ensure that all members can fully understand and participate in discussions.` },
  { article: 'Article 5', subarticle: '5.0.6 Leadership Term', verse: 1, text: `A leadership term shall last for two years. Newly elected leaders shall serve for 23 months and must be steps down in the month they commence their leadership.` },
  { article: 'Article 5', subarticle: '5.0.6 Leadership Term', verse: 2, text: `This structure encourages accountability and allows for regular opportunities for new leadership to emerge.` },

  { article: 'Article 6', subarticle: '6.0.1 Monthly Executive Board Meetings', verse: 1, text: `The executive board shall hold monthly conference call meetings through a secure platform, such as their dedicated WhatsApp group. These meetings are essential for ensuring that the organization's objectives remain alive and relevant.` },
  { article: 'Article 6', subarticle: '6.0.1 Monthly Executive Board Meetings', verse: 2, text: `At the end of each month, the executive board shall conduct these conference calls, during which they will document the discussions and decisions in their minute book or another secure location for record-keeping.` },
  { article: 'Article 6', subarticle: '6.0.2 Committee Meetings', verse: 1, text: `Committees shall also conduct their own conference meetings to evaluate the performance of the executive board and ensure alignment with the organization's goals.` },
  { article: 'Article 6', subarticle: '6.0.2 Committee Meetings', verse: 2, text: `The Doma Outreach Team, which includes both the executive board and committee members, shall hold joint conference calls to discuss the organization's progress.` },
  { article: 'Article 6', subarticle: '6.0.2 Committee Meetings', verse: 3, text: `These meetings will occur every two months. In the first month, the executive board will meet independently, while in the second month, they will convene two days before the joint meeting with the committee.` },
  { article: 'Article 6', subarticle: '6.0.2 Committee Meetings', verse: 4, text: `Both groups shall document their meeting agendas to ensure clarity and accountability.` },
  { article: 'Article 6', subarticle: '6.0.3 Member Engagement', verse: 1, text: `After six months, all members shall be given the opportunity to voice their concerns openly.` },
  { article: 'Article 6', subarticle: '6.0.3 Member Engagement', verse: 2, text: `The chairperson will request free opinions from members, encouraging them to share their thoughts, ideas, and any developmental suggestions they may have.` },
  { article: 'Article 6', subarticle: '6.0.3 Member Engagement', verse: 3, text: `The platform allows members to express themselves freely, whether through messages, letters, voice clips, or during a conference call where they will have the stage to speak.` },
  { article: 'Article 6', subarticle: '6.0.3 Member Engagement', verse: 4, text: `Even if the discussions last for two days, members are encouraged to share their insights on both development opportunities and any potential oversights by the Outreach Team. The open forum/discussion will be conducted twice a year.` },
  { article: 'Article 6', subarticle: '6.0.4 Meeting Frequency', verse: 1, text: `Monthly conference call meetings among the executive board: 12 per year.` },
  { article: 'Article 6', subarticle: '6.0.4 Meeting Frequency', verse: 2, text: `Joint conference call meetings between the executive board and committee: 6 per year.` },
  { article: 'Article 6', subarticle: '6.0.4 Meeting Frequency', verse: 3, text: `Open opinion-sharing sessions with members: 2 per year.` },
  { article: 'Article 6', subarticle: '6.0.4 Meeting Frequency', verse: 4, text: `Throughout the two-year leadership term, these meetings will culminate in 23 documented sessions, allowing for a thorough handover to the new board at the end of their term.` },
  { article: 'Article 6', subarticle: '6.0.4 Documentation', verse: 1, text: `All meetings shall be documented, and these records will be reported to the new board.` },
  { article: 'Article 6', subarticle: '6.0.4 Documentation', verse: 2, text: `This documentation is crucial for preserving the history of the organization and ensuring continuity in its operations.` },

  { article: 'Article 7', subarticle: '7.0.1 Age Requirements', verse: 1, text: `Candidates for Doma Global Youth representative positions must be between the ages of 21 and 37 years old.` },
  { article: 'Article 7', subarticle: '7.0.2 Leadership Positions', verse: 1, text: `The Chairperson must be someone who has reliable access to the internet and can be available online consistently to fulfil their duties.` },
  { article: 'Article 7', subarticle: '7.0.2 Leadership Positions', verse: 2, text: `Both the Chairperson and Secretary must have a minimum education level of Form 4 or above.` },
  { article: 'Article 7', subarticle: '7.0.3 Educational Requirements', verse: 1, text: `Candidates for all elected positions, including the Board of Committee, must have a minimum education level of Grade 8 or above.` },
  { article: 'Article 7', subarticle: '7.0.4 Character and Conduct', verse: 1, text: `Candidates must demonstrate a history of being cooperative, professional, and committed to the goals and values of Doma Global Youth.` },
  { article: 'Article 7', subarticle: '7.0.4 Character and Conduct', verse: 2, text: `Evidence of unethical, discriminatory, or disruptive behaviour will disqualify a candidate from the election process.` },
  { article: 'Article 7', subarticle: '7.0.5 Additional Considerations', verse: 1, text: `Candidates should have a strong understanding of the Doma community and a genuine interest in serving the organization's mission and objectives.` },
  { article: 'Article 7', subarticle: '7.0.5 Additional Considerations', verse: 2, text: `Prior experience in leadership roles, community engagement, or relevant fields would be viewed favourably but is not a strict requirement.` },
  { article: 'Article 7', subarticle: '7.0.5 Additional Considerations', verse: 3, text: `Candidates should be willing to dedicate the necessary time and energy to fulfil the duties of their elected position.` },
  { article: 'Article 7', subarticle: '7.0.5 Additional Considerations', verse: 4, text: `Elected representatives should strive to be positive role models and ambassadors for Doma Global Youth both online and in the local communities.` },

  { article: 'Article 8', subarticle: '8.0.1 Contribution Collection', verse: 1, text: `The Treasurer shall communicate with the Doma Global Youth community via the organization's online forum about the required membership contributions and how they can be paid.` },
  { article: 'Article 8', subarticle: '8.0.1 Contribution Collection', verse: 2, text: `The Executive Board will convene to decide on the appropriate methods and timeline for collecting the contributions.` },
  { article: 'Article 8', subarticle: '8.0.1 Contribution Collection', verse: 3, text: `If any issues or challenges arise related to contribution collection, the Executive Board will meet to discuss and determine how to resolve the situation.` },
  { article: 'Article 8', subarticle: '8.0.2 Borrowing Procedures', verse: 1, text: `Any individual who borrows money, equipment, or other resources from the Doma Global Youth finance office must return the borrowed items within one month.` },
  { article: 'Article 8', subarticle: '8.0.2 Borrowing Procedures', verse: 2, text: `If the borrowed items are not returned within one month, the Executive Board will wait an additional month and then follow up with the borrower.` },
  { article: 'Article 8', subarticle: '8.0.2 Borrowing Procedures', verse: 3, text: `If the borrower still fails to return the borrowed items after the second month, the Executive Board has the authority to take appropriate measures to recover the equivalent value, in order to prevent such incidents from happening again and to protect the organization's resources.` },
  { article: 'Article 8', subarticle: '8.0.2 Borrowing Procedures', verse: 4, text: `Any individual who wishes to borrow money or other resources from the Doma Global Youth finance office must submit a formal written request letter, outlining the reason for the request.` },
  { article: 'Article 8', subarticle: '8.0.2 Borrowing Procedures', verse: 5, text: `The finance officer will then forward the request letter to the Chairperson and Secretary, who will review and determine whether to approve the request.` },
  { article: 'Article 8', subarticle: '8.0.2 Borrowing Procedures', verse: 6, text: `No financial or resource assistance will be provided without the knowledge and approval of the finance officer, Chairperson, and Secretary.` },
  { article: 'Article 8', subarticle: '8.0.3 Transparency and Accountability', verse: 1, text: `Doma Global Youth is committed to maintaining the highest standards of financial transparency and accountability. All financial records, transactions, and resource utilization will be regularly audited and made available to the community. The organization will strive to use its resources efficiently and effectively to further its mission and serve the Doma community.` },

  { article: 'Article 9', subarticle: '9.0.1 Member-to-Member Conflicts', verse: 1, text: `Any controversies or disputes between individual members shall first be addressed by other members who are present in the forum.` },
  { article: 'Article 9', subarticle: '9.0.1 Member-to-Member Conflicts', verse: 2, text: `If the members involved in the conflict are unable to resolve the issue amongst themselves, an Executive Board or Committee member shall intervene to stop the argument, unless the debate is deemed constructive and beneficial.` },
  { article: 'Article 9', subarticle: '9.0.1 Member-to-Member Conflicts', verse: 3, text: `Informal greetings are not allowed. Only official and formal greetings should be used.` },
  { article: 'Article 9', subarticle: '9.0.1 Member-to-Member Conflicts', verse: 4, text: `If two members continue to quarrel in the forum after being warned to stop, they will be temporarily removed from the forum. They will be allowed to re-join after 24 hours, provided they agree to stop the quarrelling and offer apologies to the forum members.` },
  { article: 'Article 9', subarticle: '9.0.1 Member-to-Member Conflicts', verse: 5, text: `Any member who takes sides or refuses to remain neutral in a conflict shall be approached and warned not to repeat such behaviour, as the goal is to find a resolution, not escalate the conflict.` },
  { article: 'Article 9', subarticle: '9.0.2 Board-Member Conflicts', verse: 1, text: `Any conflicts between an individual Executive Board member and a regular member shall be evaluated by the full Executive Board, and a fair resolution shall be determined without bias.` },
  { article: 'Article 9', subarticle: '9.0.2 Board-Member Conflicts', verse: 2, text: `Contradictions or disputes amongst the Executive Board members themselves shall be resolved internally by the Board. If two members are involved, the remaining Board members shall judge the problem and find a solution.` },
  { article: 'Article 9', subarticle: '9.0.3 Disciplinary Measures', verse: 1, text: `Any actions or behaviours that go against the objectives and principles of Doma Global Youth shall result in the suspension of the individual, with the level of suspension determined by the severity of the misbehaviour.` },
  { article: 'Article 9', subarticle: '9.0.3 Disciplinary Measures', verse: 2, text: `In the case of looting or theft of Doma Global Youth's items, the individual's name shall be recorded in the organization's history notebook.` },
  { article: 'Article 9', subarticle: '9.0.3 Disciplinary Measures', verse: 3, text: `If the Executive Board is engaged in a heavy quarrel that spirals out of control, the matter shall be resolved by the Board of Committee. If the issue is manageable, the Board shall resume their work. If members are found guilty, they shall be suspended.` },
  { article: 'Article 9', subarticle: '9.0.3 Disciplinary Measures', verse: 4, text: `If the conflict within the Executive Board is not easily resolved, the Board of Committee shall act as the interim Executive Board until the next election.` },
  { article: 'Article 9', subarticle: '9.0.3 Disciplinary Measures', verse: 5, text: `If the Board of Committee is found to have made mistakes, they shall discuss and resolve the issues amongst themselves. If the problems persist, the Executive Board may intervene.` },
  { article: 'Article 9', subarticle: '9.0.3 Disciplinary Measures', verse: 6, text: `Any individual or group found to be acting outside the objectives of Doma Global Youth shall be replaced.` },
  { article: 'Article 9', subarticle: '9.0.4 Alternative Dispute Resolution', verse: 1, text: `Doma Global Youth encourages the use of alternative dispute resolution mechanisms, such as mediation and arbitration, to help resolve conflicts within the organization. The organization shall provide guidance and support to members on accessing these resources as needed.` },

  { article: 'Article 10', subarticle: '10.0.1 Collaboration with Doma Community Associations', verse: 1, text: `Doma Global Youth (DGY) is an organization that works in close collaboration with other Doma community associations from different locations around the world. The primary goal of these collaborations is to work towards the betterment, unity, and peace of the Doma community.` },
  { article: 'Article 10', subarticle: '10.0.1 Collaboration with Doma Community Associations', verse: 2, text: `DGY collaborates with associations such as the Doma Association in the United States of America, the Doma Association in Australia, and others. These partnerships allow DGY to leverage the resources, expertise, and networks of these organizations to drive positive change and promote unity and peace within the Doma community.` },
  { article: 'Article 10', subarticle: '10.0.2 Non-Political Nature of DGY', verse: 1, text: `Doma Global Youth is not a political organization. However, DGY does hold a stance on behalf of the Doma community when it comes to issues of neglect, bias, or stereotyping from neighbouring communities and South Sudan at large. DGY aims to give a voice to the Doma community in such situations and advocate for their rights and interests.` },
  { article: 'Article 10', subarticle: '10.0.3 Community Development Projects', verse: 1, text: `Another key goal of DGY's collaborations with other Doma associations is to bring about projects that will contribute to the development, unity, and peace of the Doma community. These projects may include initiatives related to education, healthcare, infrastructure, economic empowerment, and other areas that are crucial for the upliftment and cohesion of the community.` },
  { article: 'Article 10', subarticle: '10.0.3 Community Development Projects', verse: 2, text: `DGY is committed to working closely with its partner organizations to identify and implement these community development projects, ensuring that they are aligned with the needs, aspirations, and the pursuit of peace and unity within the Doma people.` },

  { article: 'Article 11', subarticle: '11.0.1 Outgoing Board Report', verse: 1, text: `The outgoing board of Doma Global Youth (DGY) shall prepare a detailed report of their achievements, obstacles faced, and all the resources they have mobilized and utilized during their tenure. This report should be presented in a written format, outlining the key steps and milestones accomplished.` },
  { article: 'Article 11', subarticle: '11.0.2 Handover Process', verse: 1, text: `The handover process shall be overseen by the chairperson of the outgoing board. If the chairperson is unavailable, the one who is acting in his/her place shall present all the items and resources to the incoming board.` },
  { article: 'Article 11', subarticle: '11.0.2 Handover Process', verse: 2, text: `The new chairperson and their board shall communicate with the electoral committee to determine the appropriate location where the items and equipment will be submitted.` },
  { article: 'Article 11', subarticle: '11.0.3 Documentation and Acknowledgement', verse: 1, text: `All equipment, resources, and monetary assets shall be documented in a well-drafted letter by the chairperson of the outgoing board and presented to the electoral committee. The electoral committee shall then write a separate letter acknowledging the receipt of these items.` },
  { article: 'Article 11', subarticle: '11.0.3 Documentation and Acknowledgement', verse: 1, text: `The individual or group who has been chosen to receive the items and resources shall also write a letter confirming that they have received all the materials as listed in the documentation.` },
  { article: 'Article 11', subarticle: '11.0.4 Commencement of New Board', verse: 1, text: `The incoming board shall commence their work in the name of the Omnipotent, Almighty Father, and shall thrive in the name of the Doma Payam.` },
  { article: 'Article 11', subarticle: '11.0.5 Closing with Bible Verse', verse: 1, text: `“And let the peace of Christ rule in your hearts, to which indeed you were called in one body. And be thankful.” (Colossians 3:15)` },

  { part: 'Part Three', subarticle: '12.1 Draft', verse: null, text: `This document was drafted by: Duol Puot Dup; Wakow Gatwech Malual; Gatwech Riak Pur; Gattuoch Kuei Duach; Mach khot Jhaka.` },
  { part: 'Part Three', subarticle: '12.2 Review', verse: null, text: `This document was reviewed by: Daniel Mayuak Reath; Aliza Nyajuok Chuol; Bhan Nuai Deng; Latjor Chuol Tiok.` },
]

function citation(clause) {
  if (!clause.article && clause.part === 'Acknowledgement and Thanksgiving') {
    return `${clause.part}, Verse ${clause.verse}`
  }

  const location = clause.article
    ? `${clause.article}, Subarticle ${clause.subarticle}`
    : `${clause.part}, Section ${clause.subarticle}`
  return clause.verse ? `${location}, Verse ${clause.verse}` : location
}

function formatClauses(matches) {
  return `Doma Global Youth • Official Governing Document • December 2023\n\n` +
    matches.map((clause) => `${citation(clause)}\n“${clause.text}”`).join('\n\n')
}

function findBylawAnswer(query) {
  const explicitSection = query.match(/\b\d+(?:\.\d+){1,2}\b/)
  if (explicitSection) {
    let matches = clauses.filter((clause) => clause.subarticle.startsWith(explicitSection[0]))
    const explicitVerse = query.match(/\b(?:verse|paragraph)\s*(\d+)\b/i)
    if (explicitVerse) {
      matches = matches.filter((clause) => clause.verse === Number(explicitVerse[1]))
    }
    return matches.length ? formatClauses(matches.slice(0, 3)) : null
  }

  let searchableClauses = clauses
  const explicitArticle = query.match(/\barticle\s+(\d{1,2})\b/i)
  if (explicitArticle) {
    searchableClauses = clauses.filter((clause) => clause.article === `Article ${explicitArticle[1]}`)
    if (!searchableClauses.length) return null

    const remainingTerms = tokenize(query.replace(explicitArticle[0], ''))
      .filter((term) => !ignoredTerms.has(term))
    if (!remainingTerms.length) {
      return formatClauses(searchableClauses.slice(0, 3))
    }
  }

  const matches = findTextMatches(query, searchableClauses)
  return matches.length ? formatClauses(matches) : null
}

module.exports = { findBylawAnswer }
