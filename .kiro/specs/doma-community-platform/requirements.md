# Doma Payam / District Community Digital Platform
## Requirements

### Project Overview
An official, community-managed digital platform for preserving and sharing the history, identity, culture and current affairs of Doma, located in Ulang County, Upper Nile State, South Sudan. Delivered as a mobile-first responsive website with installable PWA support.

---

## Requirement 1 — Home Page

**User Story:** As a public visitor, I want a welcoming home page that shows Doma's identity and gives me quick access to all major sections, so that I can find what I need immediately.

### Acceptance Criteria

1. GIVEN a visitor opens the site WHEN the home page loads THEN it displays the Doma name, logo/emblem, a short community introduction and the administrative location (Ulang County, Upper Nile State, South Sudan).
2. GIVEN a visitor is on the home page WHEN the page renders THEN it shows featured history, latest news articles, featured songs, recent videos and photo highlights in designated sections.
3. GIVEN a visitor is on the home page WHEN they look at navigation THEN they see clear links to: History, Music & Audio, Videos, Photo Gallery, Leaders, News, Events and About Doma.
4. GIVEN a visitor is on the home page WHEN they want to search THEN a global search bar is visible and functional.
5. GIVEN a visitor is on the home page WHEN they look for social media links THEN links to official community social-media accounts are displayed.
6. GIVEN an administrator is logged in WHEN they manage the home page THEN they can update banners and choose which items are featured in each section without editing source code.
7. GIVEN a visitor opens the site on a small phone screen WHEN the page renders THEN the layout adapts to the screen size and all navigation remains accessible.

---

## Requirement 2 — History and Community Stories

**User Story:** As a visitor or researcher, I want to read, listen to and explore Doma's history and oral traditions, so that I can learn about and preserve community knowledge.

### Acceptance Criteria

1. GIVEN an editor creates a history record WHEN they fill in the form THEN they can record: title, author/narrator, contributor, date or estimated period, place, language, subject tags, source and verification status.
2. GIVEN an editor saves a story WHEN they choose the content type THEN they can attach written text, oral-history audio transcripts, scanned documents and related photographs to a single record.
3. GIVEN an administrator reviews a story WHEN they set its status THEN they can mark it as: Verified, Under Review, Disputed, or Awaiting More Information.
4. GIVEN a visitor browses the History section WHEN they open the timeline view THEN stories are displayed in chronological order by date or estimated period.
5. GIVEN a visitor browses the History section WHEN they select a topic collection THEN they see only stories grouped under that topic.
6. GIVEN a visitor views a story WHEN the story has related media THEN audio players, image viewers and document links are embedded in or attached to the story page.

---

## Requirement 3 — Music and Audio Archive

**User Story:** As a visitor, I want to discover, stream and download Doma songs and audio recordings, so that I can enjoy and preserve the community's musical heritage.

### Acceptance Criteria

1. GIVEN a media manager uploads an audio file WHEN they select the category THEN they can classify it as: Traditional Song, Modern Song, Praise Song, Historical Recording, Poetry, Speech, Interview or Other Audio.
2. GIVEN a media manager uploads an audio file WHEN they complete the upload form THEN they can record: title, singer/artist, songwriter (if known), language, genre, year, description and tags.
3. GIVEN an audio file is uploaded WHEN the system processes it THEN it stores an original master file and generates a smaller web-optimised listening copy.
4. GIVEN a visitor opens a song page WHEN the page loads THEN they can stream the audio directly in the browser without downloading.
5. GIVEN a media manager sets download permission to allowed WHEN a visitor views that track THEN a download button is visible and functional; if permission is not granted the download button is hidden.
6. GIVEN a visitor uses the Music section WHEN they search THEN they can search and filter by title, singer, category or year.
7. GIVEN an administrator creates a playlist WHEN they add tracks THEN visitors can browse and play playlists and see related songs on a track page.
8. GIVEN audio files are uploaded WHEN the system accepts them THEN it supports MP3, M4A, WAV and AAC formats.

---

## Requirement 4 — Video Archive

**User Story:** As a visitor, I want to watch community videos and cultural recordings, so that I can experience events and history I could not attend in person.

### Acceptance Criteria

1. GIVEN a media manager uploads a video WHEN they categorise it THEN they can assign it to: Cultural Performance, Interview, Documentary, Ceremony, Community Event, Education, Announcement or Other.
2. GIVEN a media manager uploads a video WHEN they complete the form THEN they can record: title, description, people shown, location, recording date, event name, language, contributor, rights and privacy status.
3. GIVEN a large video file is being uploaded WHEN the connection is interrupted THEN the upload resumes from the point of interruption rather than restarting.
4. GIVEN a video is uploaded WHEN the system processes it THEN it generates a thumbnail image and at least two playback quality versions (e.g. low and standard resolution).
5. GIVEN a visitor plays a video WHEN they are on a slow connection THEN they can select a lower playback quality.
6. GIVEN a media manager sets download permission WHEN a visitor views a video THEN the download option is shown or hidden according to the per-item permission setting.
7. GIVEN a video is uploaded WHEN the system accepts it THEN it supports MP4 and MOV input formats and converts to a web-friendly playback format.

---

## Requirement 5 — Photo Gallery

**User Story:** As a visitor, I want to browse photographs of Doma's people, places and events, so that I can see the community's history and culture visually.

### Acceptance Criteria

1. GIVEN an editor adds a photo WHEN they complete the metadata form THEN they can record: caption, photographer or source, approximate date, location, names of people shown (where consent is appropriate) and image rights.
2. GIVEN a photo is uploaded WHEN the system processes it THEN it generates a small thumbnail, a web-sized display copy and retains the original file.
3. GIVEN an editor organises photos WHEN they assign categories THEN they can group photos by: year, event, place, subject, people, cultural activity or collection/album.
4. GIVEN a visitor browses the gallery WHEN they open an album THEN they can view photos in a slideshow mode.
5. GIVEN a visitor uses gallery search or filters WHEN they apply a filter THEN results update to show only photos matching that year, event, place or category.
6. GIVEN a media manager sets an original file as downloadable WHEN a visitor views that photo THEN a download link for the original is available; otherwise only the web-sized copy is accessible.
7. GIVEN an editor or archivist identifies an error in a caption WHEN they submit a correction THEN the correction goes through an editor review workflow before the public page is updated.

---

## Requirement 6 — Leaders and Institutions Directory

**User Story:** As a visitor or researcher, I want to find records of Doma's past and present leaders across all categories, so that I can understand who has led the community and in what capacity.

### Acceptance Criteria

1. GIVEN an editor creates a leader profile WHEN they complete the form THEN they can record: full name, public title, portrait (optional), leadership category, institution, position, locality, start year, end year, whether current or former, biography, achievements/contributions, sources, verification status and editor notes.
2. GIVEN a date or detail is unknown WHEN an editor enters the record THEN they can record it as "Unknown" or "Not confirmed" rather than leaving the field blank or inventing a value.
3. GIVEN an editor assigns a leadership category WHEN they select from the list THEN the available categories are: Political, Government & Administration, Community Organisation, Religious, Traditional and Other.
4. GIVEN an editor links related content WHEN they edit a leader profile THEN they can attach related documents, photos, audio recordings and videos to the profile.
5. GIVEN a visitor uses the Leaders section WHEN they apply filters THEN they can filter by: year/period, locality, leadership category, institution and current/former status.
6. GIVEN an administrator sets a record's verification status WHEN a visitor views that profile THEN the status (Verified / Under Review / Not Confirmed) is visible.
7. GIVEN a visitor views a leader profile for a political or administrative role WHEN the profile is complete THEN they can see predecessor and successor names where recorded.

---

## Requirement 7 — News, Announcements and Events

**User Story:** As a community member, I want to read current news and find out about upcoming events, so that I can stay informed about what is happening in Doma.

### Acceptance Criteria

1. GIVEN an editor creates a news article WHEN they complete the form THEN they can record: title, author, category, featured image, publication date, tags and body text.
2. GIVEN an editor sets the article status WHEN they choose from the options THEN available statuses are: Draft, Scheduled, Published.
3. GIVEN an editor publishes a correction to an article WHEN they save the update THEN the article shows the correction date and a correction note visible to the public.
4. GIVEN an administrator creates an event record WHEN they complete the form THEN they can record: event name, date, location, organiser, description and contact details approved for public display.
5. GIVEN a visitor browses News & Events WHEN they use archive filters THEN they can filter by year, category and keyword.
6. GIVEN an editor schedules an article WHEN the scheduled date and time arrives THEN the article is published automatically without manual intervention.

---

## Requirement 8 — Global Search and Archive

**User Story:** As a visitor, I want to search across all content on the platform, so that I can find specific stories, people, songs, photos or news regardless of section.

### Acceptance Criteria

1. GIVEN a visitor types a search query WHEN they submit it THEN results are returned from: Stories, Songs, Videos, Photos, Leaders, News and Events.
2. GIVEN search results are displayed WHEN the visitor applies filters THEN they can narrow results by: category, year/period, locality, language, institution, leadership type and media type.
3. GIVEN an item is published WHEN it is assigned a URL THEN that URL is permanent and stable so that shared links continue to work after the item is updated or moved.
4. GIVEN a visitor uses archive views WHEN they browse THEN they can explore content by year, event, collection and content type.
5. GIVEN an administrator manages tags and categories WHEN they edit the taxonomy THEN changes apply consistently across all content that uses those tags or categories.
6. GIVEN an archivist needs to bulk-manage records WHEN they use the admin dashboard THEN they can export metadata and import bulk archive records in a supported format.

---

## Requirement 9 — Media Upload Pipeline

**User Story:** As a contributor or media manager, I want to upload audio, video and image files reliably even on a slow connection, so that community media reaches the archive without data loss.

### Acceptance Criteria

1. GIVEN a contributor uploads a large file WHEN the connection drops THEN the upload resumes from the interrupted point after reconnection rather than restarting from zero.
2. GIVEN a file is being uploaded WHEN it is in progress THEN the uploader sees a progress indicator showing bytes uploaded, percentage complete and estimated time remaining.
3. GIVEN a file upload fails WHEN the error is displayed THEN the uploader sees a clear error message and a retry option.
4. GIVEN an administrator configures upload limits WHEN they set file-size rules THEN limits are configurable per role and per media type (image, audio, video), not a single universal limit.
5. GIVEN a file is submitted for upload WHEN the server receives it THEN the server validates the file type and actual file content and rejects executable or unsafe files.
6. GIVEN an image is uploaded WHEN the system processes it THEN it automatically generates a thumbnail and a web-sized copy while storing the original.
7. GIVEN an audio file is uploaded WHEN the system processes it THEN it generates a web-optimised listening copy alongside the original.
8. GIVEN a video is uploaded WHEN the system processes it THEN it generates a thumbnail and at least two resolution versions for adaptive playback.
9. GIVEN media files are stored WHEN the system writes them THEN original files and optimised web copies are stored separately, and processing status is recorded in the database.
10. GIVEN an item's download setting is configured WHEN a visitor requests that file THEN access is granted or denied according to the per-item setting: Public Download, Stream/View Only, Members Only or Restricted/Private.

---

## Requirement 10 — Social Sharing

**User Story:** As a visitor, I want to share content from the platform to social media and messaging apps, so that I can spread community stories and news.

### Acceptance Criteria

1. GIVEN a visitor views any public content page WHEN they click a share button THEN they can share to: Facebook, WhatsApp, Telegram and X (Twitter).
2. GIVEN a link to a platform page is shared WHEN it is previewed in a messaging app or social network THEN it displays the correct page title, summary and featured image (Open Graph / meta tags).
3. GIVEN the platform links to official social-media accounts WHEN a visitor views those links THEN they open the correct external community pages.
4. GIVEN the platform stores authoritative content WHEN that content is also shared socially THEN the original files and records remain on the platform archive and are not dependent on the social platform for preservation.

---

## Requirement 11 — User Roles and Access Control

**User Story:** As a super administrator, I want granular role-based permissions, so that each team member can only do what their role requires and sensitive actions are protected.

### Acceptance Criteria

1. GIVEN the system is configured WHEN user roles are assigned THEN the following roles exist with distinct permission sets: Public Visitor, Registered Contributor, Editor/Content Officer, Archivist/Historian, Media Manager, Administrator and Super Administrator.
2. GIVEN a user is assigned the Contributor role WHEN they use the platform THEN they can submit content for review and view the status of their own submissions, but cannot publish or edit others' content.
3. GIVEN a user is assigned the Editor role WHEN they use the platform THEN they can create, edit and prepare content for publication within their assigned sections, and moderate submissions.
4. GIVEN a user is assigned the Administrator role WHEN they access the dashboard THEN they can manage content, categories, menus, users and homepage settings but cannot change technical/system-level configuration unless also assigned Super Administrator.
5. GIVEN a user is assigned Super Administrator WHEN they access the dashboard THEN they can manage technical configuration, administrator accounts, security settings and system-wide access.
6. GIVEN any privileged action is performed WHEN it is saved THEN the action is recorded in an audit log with the user identity, action type, affected item and timestamp.
7. GIVEN an item is deleted WHEN the deletion is actioned THEN it is soft-deleted and held in a recoverable state for a defined recovery period before permanent deletion.

---

## Requirement 12 — Administration Dashboard

**User Story:** As an administrator, I want a secure dashboard where I can manage all platform content and settings without developer assistance, so that the platform stays current and accurate.

### Acceptance Criteria

1. GIVEN an administrator is logged in WHEN they use the dashboard THEN they can create, edit, preview, publish, unpublish, schedule, archive and restore any content type.
2. GIVEN an administrator manages structure WHEN they use the dashboard THEN they can edit pages, homepage sections, navigation menus, categories, tags, media albums and leader profiles.
3. GIVEN a submission arrives from a contributor WHEN an administrator or editor reviews it THEN they can approve, reject or request changes with a reason recorded.
4. GIVEN an administrator monitors media WHEN they open the media dashboard THEN they can see upload status, storage usage, failed media processing jobs and basic site analytics.
5. GIVEN an administrator searches the audit log WHEN they apply a filter THEN they can find records of who changed or deleted a specific item and when.
6. GIVEN an administrator accesses the platform WHEN they log in THEN they must authenticate with a strong password; privileged accounts require multi-factor authentication (MFA).

---

## Requirement 13 — Security and Privacy

**User Story:** As a community platform owner, I want robust security and privacy controls, so that the archive is protected and community members' information is handled responsibly.

### Acceptance Criteria

1. GIVEN the platform is deployed WHEN any page is served THEN all traffic uses HTTPS and there are no mixed-content HTTP resources.
2. GIVEN a file is uploaded WHEN the server processes it THEN executable file types are rejected; only explicitly allowed media types are accepted.
3. GIVEN personal or identifiable information is collected WHEN it is stored THEN it is held only for the stated purpose and a privacy notice explains what is collected, why and how it is protected.
4. GIVEN sensitive or culturally restricted content is submitted WHEN an editor or archivist reviews it THEN it can be marked as Private, Restricted or Members Only so it is not publicly accessible.
5. GIVEN the platform database and media files exist WHEN automated backups run THEN the database and media are backed up separately, backups are encrypted where possible, and restoration is tested and documented.
6. GIVEN an item contains identifiable people, private recordings or sensitive ceremonies WHEN it is submitted THEN the system requires the submitter to record rights/consent information before the item can be published.

---

## Requirement 14 — Accessibility and Low-Bandwidth Support

**User Story:** As a visitor on a low-end Android phone with a slow connection, I want the platform to load quickly and work reliably, so that connectivity limitations do not prevent me from accessing community content.

### Acceptance Criteria

1. GIVEN a visitor uses the platform on Android, iPhone/iPad, Windows or macOS WHEN they open any page THEN it renders correctly in current versions of major browsers on each platform.
2. GIVEN a visitor is on a small phone screen WHEN any page loads THEN the layout is responsive and all content and navigation are usable without horizontal scrolling.
3. GIVEN a supported browser is used WHEN a visitor chooses to install the PWA THEN the platform can be added to the home screen and provides installable PWA behaviour as supported by that browser.
4. GIVEN a visitor views a media-heavy page WHEN it loads THEN images are lazy-loaded, compressed previews are shown first and large files are not downloaded until the visitor requests them.
5. GIVEN a visitor plays a video WHEN multiple quality options are available THEN they can manually select a lower resolution to reduce data usage.
6. GIVEN a visitor uses keyboard navigation WHEN they tab through the page THEN all interactive elements are reachable and operable by keyboard alone.
7. GIVEN an image is added to any page WHEN it is published THEN it has descriptive alternative text.

---

## Requirement 15 — About Doma and Governance Pages

**User Story:** As a visitor, I want to understand who runs the platform, how to contribute and how my rights are protected, so that I can trust the platform and participate appropriately.

### Acceptance Criteria

1. GIVEN a visitor opens the About section WHEN the page loads THEN it explains the platform's purpose, governance structure and editorial principles.
2. GIVEN a visitor wants to contact the platform team WHEN they use the contact form or listed contact details THEN their message is delivered to the designated administrators, with spam protection in place.
3. GIVEN a visitor wants to contribute content WHEN they read the contribution guidelines THEN they find clear instructions on how to submit, what rights/consent information is required and what the review process involves.
4. GIVEN a visitor wants to request a correction or removal WHEN they look for the process THEN a clear correction/takedown request process is documented and accessible.
5. GIVEN a visitor reads the privacy notice WHEN it is displayed THEN it explains what personal information is collected, the purpose of collection and how it is protected.

---

## Requirement 16 — Social Media Channel Integration

**User Story:** As a community member, I want the platform to automatically push content to official social media channels, so that people who follow those accounts stay informed without visiting the website directly.

### Acceptance Criteria

1. GIVEN an administrator connects a social media account WHEN they link the platform THEN they can connect and manage the following official channels: Email newsletter, Telegram channel and Facebook Page.
2. GIVEN an editor publishes a news article, announcement or event WHEN it is set to Published status THEN the platform automatically posts a summary and link to the connected Telegram channel and Facebook Page using their official APIs.
3. GIVEN an administrator configures the email newsletter WHEN a new item is published THEN subscribed members receive an email notification containing the item title, summary and a link to the full content on the platform.
4. GIVEN a social media channel is connected WHEN the connection is active THEN the platform dashboard shows the connection status (connected / disconnected / error) for each channel.
5. GIVEN an administrator wants to control what is cross-posted WHEN they publish content THEN they can choose per item whether to cross-post to all channels, selected channels or none.
6. GIVEN a cross-post fails WHEN the platform detects the error THEN it logs the failure, alerts the administrator in the dashboard and allows a manual retry.
7. GIVEN social media channels carry community content WHEN that content is authoritative THEN the original record is always retained on the platform archive; the social post links back to the platform as the source.

---

## Requirement 17 — Community Bot "Gatwech Kueth" (AI Assistant, Greeter and Quiz Engine)

**User Story:** As a community member using the website, WhatsApp or Telegram, I want an interactive bot named Gatwech Kueth that greets me, answers questions about Doma and challenges me with daily quizzes, so that I can feel welcomed and learn about community history in an engaging way.

### Acceptance Criteria

**Identity and name meaning**

The bot's name carries deep community meaning and must be treated with respect in all implementation decisions:

- **Gat** — son / child
- **Wech** — village / community
- **Kueth** — the forefather; the great-great-grandfather from whom the community descends and after whom the community section is named
- **Gatwech** — "sons of the village" / "sons of the community" (of Kueth)
- **Chie-Kueth** — the name the people of Doma call themselves, meaning "family of Kueth"

Gatwech Kueth therefore represents the voice of the sons and daughters of Kueth's community. The bot should speak in a manner consistent with this identity — welcoming, proud of heritage, rooted in the community's story.

1. GIVEN the bot introduces itself in any channel WHEN it sends a message THEN it always identifies itself as **Gatwech Kueth** and signs messages with that name.
2. GIVEN the bot's introduction is displayed WHEN a new member asks who the bot is THEN the bot explains its name: that Gatwech means "sons of the village/community", Kueth is the forefather of the Doma people, and the community calls themselves Chie-Kueth — family of Kueth.

**Welcome messages**

2. GIVEN a new member joins the Telegram group or WhatsApp group WHEN the join event is detected THEN Gatwech Kueth sends a warm welcome message addressed to the new member by name, introduces the community and the platform, and invites them to ask questions or browse the website.
3. GIVEN the welcome message is sent WHEN it is composed THEN it is friendly, written in a community voice and includes a brief description of what the group is for.

**Daily greeting schedule**

4. GIVEN the clock reaches 07:00 (community local time) WHEN the morning scheduler fires THEN Gatwech Kueth sends a morning greeting to the Telegram group and WhatsApp group, wishes members a good day and reminds them to check the platform for new content.
5. GIVEN the morning greeting has been sent WHEN it is delivered THEN Gatwech Kueth immediately follows it with the **daily quiz question** (see criteria 10–14 below).
6. GIVEN the clock reaches 18:00 (community local time) WHEN the evening scheduler fires THEN Gatwech Kueth sends an evening greeting to both groups.
7. GIVEN the evening greeting has been sent WHEN it is delivered THEN Gatwech Kueth immediately follows it with the **quiz answer reveal** for that day's morning question, including the correct answer, per-option vote percentages and a short historical fact (see criterion 15).

**Q&A assistant**

8. GIVEN a visitor is on the website WHEN they open the chat widget THEN Gatwech Kueth is available to answer questions about Doma's history, culture, leaders, music and community information drawn from the platform's own content.
9. GIVEN a member messages Gatwech Kueth on Telegram or WhatsApp WHEN they ask a question THEN the bot responds with a relevant answer sourced from verified records in the platform archive.
10. GIVEN the bot is asked something it cannot answer WHEN it has no matching content THEN it responds politely, states that it does not have that information and suggests the member submit the question via the contribution or contact form on the website.

**Daily quiz — question delivery (morning)**

11. GIVEN the morning greeting fires at 07:00 WHEN the quiz question is selected THEN Gatwech Kueth sends one quiz question per day, alternating between:
    - **Multiple choice** — a question with 3 or 4 answer options labelled A, B, C (and optionally D).
    - **True or False** — a statement that members judge as True or False.
12. GIVEN a quiz question is sent to Telegram WHEN it is delivered THEN it is presented as a native **Telegram Poll** so members can tap their answer directly in the app.
13. GIVEN a quiz question is sent to WhatsApp WHEN it is delivered THEN it is presented as a clearly formatted numbered-option message; members reply with their choice (e.g. "A", "B" or "True", "False").
14. GIVEN the bot selects a quiz question WHEN it chooses the content THEN questions are drawn only from verified records in the platform's history, leaders, music and cultural archive — not invented.

**Daily quiz — answer reveal (evening)**

15. GIVEN the evening greeting fires at 18:00 WHEN the answer reveal is delivered THEN Gatwech Kueth publishes to both groups:
    - The original question restated.
    - The correct answer clearly marked.
    - The percentage of respondents who chose each option.
    - A short explanation or historical fact related to the answer.

**Administration**

16. GIVEN an administrator manages Gatwech Kueth WHEN they open the bot settings in the dashboard THEN they can: review the question queue, add or edit questions manually, enable or disable daily quiz delivery, adjust the morning greeting time (default 07:00) and the evening greeting/answer time (default 18:00), and preview scheduled messages before they send.
17. GIVEN the platform stores quiz results WHEN a quiz round ends THEN the aggregate poll results (question, options, vote counts, percentages) are saved and viewable by administrators in the dashboard.
