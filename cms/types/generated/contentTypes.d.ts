import type { Attribute, Schema } from '@strapi/strapi'

export interface AdminApiToken extends Schema.CollectionType {
  collectionName: 'strapi_api_tokens'
  info: {
    description: ''
    displayName: 'Api Token'
    name: 'Api Token'
    pluralName: 'api-tokens'
    singularName: 'api-token'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    accessKey: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'admin::api-token', 'oneToOne', 'admin::user'> & Attribute.Private
    description: Attribute.String &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }> &
      Attribute.DefaultTo<''>
    expiresAt: Attribute.DateTime
    lastUsedAt: Attribute.DateTime
    lifespan: Attribute.BigInteger
    name: Attribute.String &
      Attribute.Required &
      Attribute.Unique &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    permissions: Attribute.Relation<'admin::api-token', 'oneToMany', 'admin::api-token-permission'>
    type: Attribute.Enumeration<['read-only', 'full-access', 'custom']> &
      Attribute.Required &
      Attribute.DefaultTo<'read-only'>
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'admin::api-token', 'oneToOne', 'admin::user'> & Attribute.Private
  }
}

export interface AdminApiTokenPermission extends Schema.CollectionType {
  collectionName: 'strapi_api_token_permissions'
  info: {
    description: ''
    displayName: 'API Token Permission'
    name: 'API Token Permission'
    pluralName: 'api-token-permissions'
    singularName: 'api-token-permission'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    action: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'admin::api-token-permission', 'oneToOne', 'admin::user'> &
      Attribute.Private
    token: Attribute.Relation<'admin::api-token-permission', 'manyToOne', 'admin::api-token'>
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'admin::api-token-permission', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface AdminPermission extends Schema.CollectionType {
  collectionName: 'admin_permissions'
  info: {
    description: ''
    displayName: 'Permission'
    name: 'Permission'
    pluralName: 'permissions'
    singularName: 'permission'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    action: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    actionParameters: Attribute.JSON & Attribute.DefaultTo<{}>
    conditions: Attribute.JSON & Attribute.DefaultTo<[]>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'admin::permission', 'oneToOne', 'admin::user'> &
      Attribute.Private
    properties: Attribute.JSON & Attribute.DefaultTo<{}>
    role: Attribute.Relation<'admin::permission', 'manyToOne', 'admin::role'>
    subject: Attribute.String &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'admin::permission', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface AdminRole extends Schema.CollectionType {
  collectionName: 'admin_roles'
  info: {
    description: ''
    displayName: 'Role'
    name: 'Role'
    pluralName: 'roles'
    singularName: 'role'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    code: Attribute.String &
      Attribute.Required &
      Attribute.Unique &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'admin::role', 'oneToOne', 'admin::user'> & Attribute.Private
    description: Attribute.String
    name: Attribute.String &
      Attribute.Required &
      Attribute.Unique &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    permissions: Attribute.Relation<'admin::role', 'oneToMany', 'admin::permission'>
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'admin::role', 'oneToOne', 'admin::user'> & Attribute.Private
    users: Attribute.Relation<'admin::role', 'manyToMany', 'admin::user'>
  }
}

export interface AdminTransferToken extends Schema.CollectionType {
  collectionName: 'strapi_transfer_tokens'
  info: {
    description: ''
    displayName: 'Transfer Token'
    name: 'Transfer Token'
    pluralName: 'transfer-tokens'
    singularName: 'transfer-token'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    accessKey: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'admin::transfer-token', 'oneToOne', 'admin::user'> &
      Attribute.Private
    description: Attribute.String &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }> &
      Attribute.DefaultTo<''>
    expiresAt: Attribute.DateTime
    lastUsedAt: Attribute.DateTime
    lifespan: Attribute.BigInteger
    name: Attribute.String &
      Attribute.Required &
      Attribute.Unique &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    permissions: Attribute.Relation<
      'admin::transfer-token',
      'oneToMany',
      'admin::transfer-token-permission'
    >
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'admin::transfer-token', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface AdminTransferTokenPermission extends Schema.CollectionType {
  collectionName: 'strapi_transfer_token_permissions'
  info: {
    description: ''
    displayName: 'Transfer Token Permission'
    name: 'Transfer Token Permission'
    pluralName: 'transfer-token-permissions'
    singularName: 'transfer-token-permission'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    action: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'admin::transfer-token-permission', 'oneToOne', 'admin::user'> &
      Attribute.Private
    token: Attribute.Relation<
      'admin::transfer-token-permission',
      'manyToOne',
      'admin::transfer-token'
    >
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'admin::transfer-token-permission', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface AdminUser extends Schema.CollectionType {
  collectionName: 'admin_users'
  info: {
    description: ''
    displayName: 'User'
    name: 'User'
    pluralName: 'users'
    singularName: 'user'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    blocked: Attribute.Boolean & Attribute.Private & Attribute.DefaultTo<false>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'admin::user', 'oneToOne', 'admin::user'> & Attribute.Private
    email: Attribute.Email &
      Attribute.Required &
      Attribute.Private &
      Attribute.Unique &
      Attribute.SetMinMaxLength<{
        minLength: 6
      }>
    firstname: Attribute.String &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    isActive: Attribute.Boolean & Attribute.Private & Attribute.DefaultTo<false>
    lastname: Attribute.String &
      Attribute.SetMinMaxLength<{
        minLength: 1
      }>
    password: Attribute.Password &
      Attribute.Private &
      Attribute.SetMinMaxLength<{
        minLength: 6
      }>
    preferedLanguage: Attribute.String
    registrationToken: Attribute.String & Attribute.Private
    resetPasswordToken: Attribute.String & Attribute.Private
    roles: Attribute.Relation<'admin::user', 'manyToMany', 'admin::role'> & Attribute.Private
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'admin::user', 'oneToOne', 'admin::user'> & Attribute.Private
    username: Attribute.String
  }
}

export interface ApiAlbumAlbum extends Schema.CollectionType {
  collectionName: 'albums'
  info: {
    description: 'Photo albums'
    displayName: 'Album'
    pluralName: 'albums'
    singularName: 'album'
  }
  options: {
    draftAndPublish: true
  }
  attributes: {
    category: Attribute.Enumeration<
      ['year', 'event', 'place', 'subject', 'people', 'cultural_activity', 'collection']
    > &
      Attribute.DefaultTo<'collection'>
    cover_photo: Attribute.Media<'images'>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::album.album', 'oneToOne', 'admin::user'> & Attribute.Private
    description: Attribute.Text
    photos: Attribute.Relation<'api::album.album', 'oneToMany', 'api::photo.photo'>
    publishedAt: Attribute.DateTime
    slug: Attribute.UID<'api::album.album', 'title'> & Attribute.Required
    title: Attribute.String & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::album.album', 'oneToOne', 'admin::user'> & Attribute.Private
  }
}

export interface ApiAudioTrackAudioTrack extends Schema.CollectionType {
  collectionName: 'audio_tracks'
  info: {
    description: 'Music and audio archive'
    displayName: 'Audio Track'
    pluralName: 'audio-tracks'
    singularName: 'audio-track'
  }
  options: {
    draftAndPublish: true
  }
  attributes: {
    artwork: Attribute.Media<'images'>
    audio_file: Attribute.Media<'audios' | 'files'>
    category: Attribute.Enumeration<
      [
        'traditional_song',
        'modern_song',
        'praise_song',
        'historical_recording',
        'poetry',
        'speech',
        'interview',
        'other'
      ]
    > &
      Attribute.Required
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::audio-track.audio-track', 'oneToOne', 'admin::user'> &
      Attribute.Private
    description: Attribute.Text
    download_allowed: Attribute.Boolean & Attribute.DefaultTo<false>
    genre: Attribute.String
    language: Attribute.String & Attribute.DefaultTo<'English'>
    original_file_url: Attribute.String
    processing_status: Attribute.Enumeration<['pending', 'processing', 'ready', 'failed']> &
      Attribute.DefaultTo<'pending'>
    publishedAt: Attribute.DateTime
    rights: Attribute.String
    singer: Attribute.String
    slug: Attribute.UID<'api::audio-track.audio-track', 'title'> & Attribute.Required
    songwriter: Attribute.String
    source: Attribute.String
    tags: Attribute.Relation<'api::audio-track.audio-track', 'manyToMany', 'api::tag.tag'>
    title: Attribute.String & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::audio-track.audio-track', 'oneToOne', 'admin::user'> &
      Attribute.Private
    web_copy_url: Attribute.String
    year: Attribute.Integer
  }
}

export interface ApiAuditLogAuditLog extends Schema.CollectionType {
  collectionName: 'audit_logs'
  info: {
    displayName: 'Audit Log'
    pluralName: 'audit-logs'
    singularName: 'audit-log'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    action: Attribute.String & Attribute.Required
    content_id: Attribute.String
    content_type: Attribute.String & Attribute.Required
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::audit-log.audit-log', 'oneToOne', 'admin::user'> &
      Attribute.Private
    detail: Attribute.JSON
    performed_at: Attribute.DateTime & Attribute.Required
    performed_by: Attribute.Relation<
      'api::audit-log.audit-log',
      'manyToOne',
      'plugin::users-permissions.user'
    >
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::audit-log.audit-log', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface ApiBotQuizQuestionBotQuizQuestion extends Schema.CollectionType {
  collectionName: 'bot_quiz_questions'
  info: {
    displayName: 'Bot Quiz Question'
    pluralName: 'bot-quiz-questions'
    singularName: 'bot-quiz-question'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    correct_answer: Attribute.String & Attribute.Required
    created_by_user: Attribute.Relation<
      'api::bot-quiz-question.bot-quiz-question',
      'manyToOne',
      'plugin::users-permissions.user'
    >
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<
      'api::bot-quiz-question.bot-quiz-question',
      'oneToOne',
      'admin::user'
    > &
      Attribute.Private
    explanation: Attribute.Text & Attribute.Required
    option_a: Attribute.String
    option_b: Attribute.String
    option_c: Attribute.String
    option_d: Attribute.String
    question_text: Attribute.Text & Attribute.Required
    question_type: Attribute.Enumeration<['multiple_choice', 'true_false']> & Attribute.Required
    source_content_id: Attribute.String
    source_content_type: Attribute.String
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<
      'api::bot-quiz-question.bot-quiz-question',
      'oneToOne',
      'admin::user'
    > &
      Attribute.Private
    used_on: Attribute.Date
  }
}

export interface ApiBotQuizResultBotQuizResult extends Schema.CollectionType {
  collectionName: 'bot_quiz_results'
  info: {
    displayName: 'Bot Quiz Result'
    pluralName: 'bot-quiz-results'
    singularName: 'bot-quiz-result'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    channel: Attribute.Enumeration<['telegram', 'whatsapp']> & Attribute.Required
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<
      'api::bot-quiz-result.bot-quiz-result',
      'oneToOne',
      'admin::user'
    > &
      Attribute.Private
    delivered_date: Attribute.Date & Attribute.Required
    question: Attribute.Relation<
      'api::bot-quiz-result.bot-quiz-result',
      'manyToOne',
      'api::bot-quiz-question.bot-quiz-question'
    >
    revealed: Attribute.Boolean & Attribute.DefaultTo<false>
    telegram_poll_id: Attribute.String
    total_votes: Attribute.Integer & Attribute.DefaultTo<0>
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<
      'api::bot-quiz-result.bot-quiz-result',
      'oneToOne',
      'admin::user'
    > &
      Attribute.Private
    votes_a: Attribute.Integer & Attribute.DefaultTo<0>
    votes_b: Attribute.Integer & Attribute.DefaultTo<0>
    votes_c: Attribute.Integer & Attribute.DefaultTo<0>
    votes_d: Attribute.Integer & Attribute.DefaultTo<0>
    votes_false: Attribute.Integer & Attribute.DefaultTo<0>
    votes_true: Attribute.Integer & Attribute.DefaultTo<0>
  }
}

export interface ApiBotSettingBotSetting extends Schema.CollectionType {
  collectionName: 'bot_settings'
  info: {
    displayName: 'Bot Setting'
    pluralName: 'bot-settings'
    singularName: 'bot-setting'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::bot-setting.bot-setting', 'oneToOne', 'admin::user'> &
      Attribute.Private
    description: Attribute.String
    key: Attribute.String & Attribute.Required & Attribute.Unique
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::bot-setting.bot-setting', 'oneToOne', 'admin::user'> &
      Attribute.Private
    value: Attribute.Text & Attribute.Required
  }
}

export interface ApiCategoryCategory extends Schema.CollectionType {
  collectionName: 'categories'
  info: {
    displayName: 'Category'
    pluralName: 'categories'
    singularName: 'category'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    content_type: Attribute.String
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::category.category', 'oneToOne', 'admin::user'> &
      Attribute.Private
    name: Attribute.String & Attribute.Required & Attribute.Unique
    parent: Attribute.Relation<'api::category.category', 'manyToOne', 'api::category.category'>
    slug: Attribute.UID<'api::category.category', 'name'> & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::category.category', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface ApiEventEvent extends Schema.CollectionType {
  collectionName: 'events'
  info: {
    description: 'Community events'
    displayName: 'Event'
    pluralName: 'events'
    singularName: 'event'
  }
  options: {
    draftAndPublish: true
  }
  attributes: {
    contact_details: Attribute.String
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::event.event', 'oneToOne', 'admin::user'> & Attribute.Private
    description: Attribute.RichText
    event_date: Attribute.DateTime & Attribute.Required
    featured_image: Attribute.Media<'images'>
    location: Attribute.String
    name: Attribute.String & Attribute.Required
    organiser: Attribute.String
    publishedAt: Attribute.DateTime
    slug: Attribute.UID<'api::event.event', 'name'> & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::event.event', 'oneToOne', 'admin::user'> & Attribute.Private
  }
}

export interface ApiLeaderLeader extends Schema.CollectionType {
  collectionName: 'leaders'
  info: {
    description: 'Leaders and institutions directory'
    displayName: 'Leader'
    pluralName: 'leaders'
    singularName: 'leader'
  }
  options: {
    draftAndPublish: true
  }
  attributes: {
    achievements: Attribute.Text
    biography: Attribute.RichText
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::leader.leader', 'oneToOne', 'admin::user'> &
      Attribute.Private
    editor_notes: Attribute.Text
    end_year: Attribute.String & Attribute.DefaultTo<'Unknown'>
    full_name: Attribute.String & Attribute.Required
    institution: Attribute.String
    is_current: Attribute.Boolean & Attribute.DefaultTo<false>
    leadership_category: Attribute.Enumeration<
      ['political', 'government_admin', 'community_org', 'religious', 'traditional', 'other']
    > &
      Attribute.Required
    locality: Attribute.String
    portrait: Attribute.Media<'images'>
    position: Attribute.String
    predecessor: Attribute.Relation<'api::leader.leader', 'oneToOne', 'api::leader.leader'>
    public_title: Attribute.String
    publishedAt: Attribute.DateTime
    related_media: Attribute.Media<'images' | 'files' | 'audios' | 'videos', true>
    slug: Attribute.UID<'api::leader.leader', 'full_name'> & Attribute.Required
    sources: Attribute.Text
    start_year: Attribute.String & Attribute.DefaultTo<'Unknown'>
    successor: Attribute.Relation<'api::leader.leader', 'oneToOne', 'api::leader.leader'>
    tags: Attribute.Relation<'api::leader.leader', 'manyToMany', 'api::tag.tag'>
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::leader.leader', 'oneToOne', 'admin::user'> &
      Attribute.Private
    verification_status: Attribute.Enumeration<['verified', 'under_review', 'not_confirmed']> &
      Attribute.DefaultTo<'under_review'>
  }
}

export interface ApiNewsArticleNewsArticle extends Schema.CollectionType {
  collectionName: 'news_articles'
  info: {
    description: 'News, announcements and statements'
    displayName: 'News Article'
    pluralName: 'news-articles'
    singularName: 'news-article'
  }
  options: {
    draftAndPublish: true
  }
  attributes: {
    author: Attribute.Relation<
      'api::news-article.news-article',
      'manyToOne',
      'plugin::users-permissions.user'
    >
    body: Attribute.RichText & Attribute.Required
    category: Attribute.Relation<
      'api::news-article.news-article',
      'manyToOne',
      'api::category.category'
    >
    correction_date: Attribute.DateTime
    correction_note: Attribute.Text
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::news-article.news-article', 'oneToOne', 'admin::user'> &
      Attribute.Private
    cross_post_email: Attribute.Boolean & Attribute.DefaultTo<false>
    cross_post_facebook: Attribute.Boolean & Attribute.DefaultTo<true>
    cross_post_telegram: Attribute.Boolean & Attribute.DefaultTo<true>
    featured_image: Attribute.Media<'images'>
    publication_date: Attribute.DateTime
    publishedAt: Attribute.DateTime
    slug: Attribute.UID<'api::news-article.news-article', 'title'> & Attribute.Required
    summary: Attribute.Text
    tags: Attribute.Relation<'api::news-article.news-article', 'manyToMany', 'api::tag.tag'>
    title: Attribute.String & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::news-article.news-article', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface ApiNotificationNotification extends Schema.CollectionType {
  collectionName: 'notifications'
  info: {
    displayName: 'Notification'
    pluralName: 'notifications'
    singularName: 'notification'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::notification.notification', 'oneToOne', 'admin::user'> &
      Attribute.Private
    message: Attribute.Text & Attribute.Required
    read: Attribute.Boolean & Attribute.DefaultTo<false>
    recipient: Attribute.Relation<
      'api::notification.notification',
      'manyToOne',
      'plugin::users-permissions.user'
    > &
      Attribute.Required
    submission: Attribute.Relation<
      'api::notification.notification',
      'manyToOne',
      'api::submission.submission'
    >
    title: Attribute.String & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::notification.notification', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface ApiPhotoPhoto extends Schema.CollectionType {
  collectionName: 'photos'
  info: {
    description: 'Photo gallery'
    displayName: 'Photo'
    pluralName: 'photos'
    singularName: 'photo'
  }
  options: {
    draftAndPublish: true
  }
  attributes: {
    album: Attribute.Relation<'api::photo.photo', 'manyToOne', 'api::album.album'>
    caption: Attribute.Text
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::photo.photo', 'oneToOne', 'admin::user'> & Attribute.Private
    date_period: Attribute.String
    download_allowed: Attribute.Boolean & Attribute.DefaultTo<false>
    image_file: Attribute.Media<'images'>
    location: Attribute.String
    original_url: Attribute.String
    people_shown: Attribute.String
    photographer: Attribute.String
    privacy_status: Attribute.Enumeration<['public', 'members_only', 'private']> &
      Attribute.DefaultTo<'public'>
    processing_status: Attribute.Enumeration<['pending', 'processing', 'ready', 'failed']> &
      Attribute.DefaultTo<'pending'>
    publishedAt: Attribute.DateTime
    rights: Attribute.String
    tags: Attribute.Relation<'api::photo.photo', 'manyToMany', 'api::tag.tag'>
    thumbnail_url: Attribute.String
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::photo.photo', 'oneToOne', 'admin::user'> & Attribute.Private
    web_url: Attribute.String
  }
}

export interface ApiProfileProfile extends Schema.SingleType {
  collectionName: 'profiles'
  info: {
    displayName: 'Profile'
    pluralName: 'profiles'
    singularName: 'profile'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::profile.profile', 'oneToOne', 'admin::user'> &
      Attribute.Private
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::profile.profile', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface ApiStoryStory extends Schema.CollectionType {
  collectionName: 'stories'
  info: {
    description: 'History and community stories'
    displayName: 'Story'
    pluralName: 'stories'
    singularName: 'story'
  }
  options: {
    draftAndPublish: true
  }
  attributes: {
    author_narrator: Attribute.String
    body: Attribute.RichText
    contributor: Attribute.Relation<
      'api::story.story',
      'manyToOne',
      'plugin::users-permissions.user'
    >
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::story.story', 'oneToOne', 'admin::user'> & Attribute.Private
    date_period: Attribute.String
    featured_image: Attribute.Media<'images'>
    language: Attribute.String & Attribute.DefaultTo<'English'>
    place: Attribute.String
    publishedAt: Attribute.DateTime
    related_media: Attribute.Media<'images' | 'files' | 'audios', true>
    slug: Attribute.UID<'api::story.story', 'title'> & Attribute.Required
    source: Attribute.Text
    summary: Attribute.Text
    tags: Attribute.Relation<'api::story.story', 'manyToMany', 'api::tag.tag'>
    title: Attribute.String & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::story.story', 'oneToOne', 'admin::user'> & Attribute.Private
    verification_status: Attribute.Enumeration<
      ['verified', 'under_review', 'disputed', 'awaiting_info']
    > &
      Attribute.DefaultTo<'under_review'>
  }
}

export interface ApiSubmissionSubmission extends Schema.CollectionType {
  collectionName: 'submissions'
  info: {
    displayName: 'Submission'
    pluralName: 'submissions'
    singularName: 'submission'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    attachments: Attribute.Media<'images' | 'files' | 'audios' | 'videos', true>
    content_id: Attribute.String
    content_type: Attribute.String & Attribute.Required
    contributor: Attribute.Relation<
      'api::submission.submission',
      'manyToOne',
      'plugin::users-permissions.user'
    >
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::submission.submission', 'oneToOne', 'admin::user'> &
      Attribute.Private
    reviewer: Attribute.Relation<
      'api::submission.submission',
      'manyToOne',
      'plugin::users-permissions.user'
    >
    reviewer_note: Attribute.Text
    status: Attribute.Enumeration<
      ['pending', 'under_review', 'approved', 'rejected', 'changes_requested']
    > &
      Attribute.DefaultTo<'pending'>
    submitted_data: Attribute.JSON
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::submission.submission', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface ApiTagTag extends Schema.CollectionType {
  collectionName: 'tags'
  info: {
    displayName: 'Tag'
    pluralName: 'tags'
    singularName: 'tag'
  }
  options: {
    draftAndPublish: false
  }
  attributes: {
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::tag.tag', 'oneToOne', 'admin::user'> & Attribute.Private
    name: Attribute.String & Attribute.Required & Attribute.Unique
    slug: Attribute.UID<'api::tag.tag', 'name'> & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::tag.tag', 'oneToOne', 'admin::user'> & Attribute.Private
  }
}

export interface ApiVideoVideo extends Schema.CollectionType {
  collectionName: 'videos'
  info: {
    description: 'Video archive'
    displayName: 'Video'
    pluralName: 'videos'
    singularName: 'video'
  }
  options: {
    draftAndPublish: true
  }
  attributes: {
    category: Attribute.Enumeration<
      [
        'cultural_performance',
        'interview',
        'documentary',
        'ceremony',
        'community_event',
        'education',
        'announcement',
        'other'
      ]
    > &
      Attribute.Required
    contributor: Attribute.Relation<
      'api::video.video',
      'manyToOne',
      'plugin::users-permissions.user'
    >
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'api::video.video', 'oneToOne', 'admin::user'> & Attribute.Private
    description: Attribute.Text
    download_allowed: Attribute.Boolean & Attribute.DefaultTo<false>
    event_name: Attribute.String
    language: Attribute.String & Attribute.DefaultTo<'English'>
    location: Attribute.String
    low_res_url: Attribute.String
    original_file_url: Attribute.String
    people_shown: Attribute.String
    privacy_status: Attribute.Enumeration<['public', 'members_only', 'private']> &
      Attribute.DefaultTo<'public'>
    processing_status: Attribute.Enumeration<['pending', 'processing', 'ready', 'failed']> &
      Attribute.DefaultTo<'pending'>
    publishedAt: Attribute.DateTime
    recording_date: Attribute.Date
    rights: Attribute.String
    slug: Attribute.UID<'api::video.video', 'title'> & Attribute.Required
    standard_res_url: Attribute.String
    tags: Attribute.Relation<'api::video.video', 'manyToMany', 'api::tag.tag'>
    thumbnail_url: Attribute.String
    title: Attribute.String & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'api::video.video', 'oneToOne', 'admin::user'> & Attribute.Private
    video_file: Attribute.Media<'videos'>
  }
}

export interface PluginContentReleasesRelease extends Schema.CollectionType {
  collectionName: 'strapi_releases'
  info: {
    displayName: 'Release'
    pluralName: 'releases'
    singularName: 'release'
  }
  options: {
    draftAndPublish: false
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    actions: Attribute.Relation<
      'plugin::content-releases.release',
      'oneToMany',
      'plugin::content-releases.release-action'
    >
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'plugin::content-releases.release', 'oneToOne', 'admin::user'> &
      Attribute.Private
    name: Attribute.String & Attribute.Required
    releasedAt: Attribute.DateTime
    scheduledAt: Attribute.DateTime
    status: Attribute.Enumeration<['ready', 'blocked', 'failed', 'done', 'empty']> &
      Attribute.Required
    timezone: Attribute.String
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'plugin::content-releases.release', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface PluginContentReleasesReleaseAction extends Schema.CollectionType {
  collectionName: 'strapi_release_actions'
  info: {
    displayName: 'Release Action'
    pluralName: 'release-actions'
    singularName: 'release-action'
  }
  options: {
    draftAndPublish: false
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    contentType: Attribute.String & Attribute.Required
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<
      'plugin::content-releases.release-action',
      'oneToOne',
      'admin::user'
    > &
      Attribute.Private
    entry: Attribute.Relation<'plugin::content-releases.release-action', 'morphToOne'>
    isEntryValid: Attribute.Boolean
    locale: Attribute.String
    release: Attribute.Relation<
      'plugin::content-releases.release-action',
      'manyToOne',
      'plugin::content-releases.release'
    >
    type: Attribute.Enumeration<['publish', 'unpublish']> & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<
      'plugin::content-releases.release-action',
      'oneToOne',
      'admin::user'
    > &
      Attribute.Private
  }
}

export interface PluginI18NLocale extends Schema.CollectionType {
  collectionName: 'i18n_locale'
  info: {
    collectionName: 'locales'
    description: ''
    displayName: 'Locale'
    pluralName: 'locales'
    singularName: 'locale'
  }
  options: {
    draftAndPublish: false
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    code: Attribute.String & Attribute.Unique
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'plugin::i18n.locale', 'oneToOne', 'admin::user'> &
      Attribute.Private
    name: Attribute.String &
      Attribute.SetMinMax<
        {
          max: 50
          min: 1
        },
        number
      >
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'plugin::i18n.locale', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface PluginUploadFile extends Schema.CollectionType {
  collectionName: 'files'
  info: {
    description: ''
    displayName: 'File'
    pluralName: 'files'
    singularName: 'file'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    alternativeText: Attribute.String
    caption: Attribute.String
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'plugin::upload.file', 'oneToOne', 'admin::user'> &
      Attribute.Private
    ext: Attribute.String
    folder: Attribute.Relation<'plugin::upload.file', 'manyToOne', 'plugin::upload.folder'> &
      Attribute.Private
    folderPath: Attribute.String &
      Attribute.Required &
      Attribute.Private &
      Attribute.SetMinMax<
        {
          min: 1
        },
        number
      >
    formats: Attribute.JSON
    hash: Attribute.String & Attribute.Required
    height: Attribute.Integer
    mime: Attribute.String & Attribute.Required
    name: Attribute.String & Attribute.Required
    previewUrl: Attribute.String
    provider: Attribute.String & Attribute.Required
    provider_metadata: Attribute.JSON
    related: Attribute.Relation<'plugin::upload.file', 'morphToMany'>
    size: Attribute.Decimal & Attribute.Required
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'plugin::upload.file', 'oneToOne', 'admin::user'> &
      Attribute.Private
    url: Attribute.String & Attribute.Required
    width: Attribute.Integer
  }
}

export interface PluginUploadFolder extends Schema.CollectionType {
  collectionName: 'upload_folders'
  info: {
    displayName: 'Folder'
    pluralName: 'folders'
    singularName: 'folder'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    children: Attribute.Relation<'plugin::upload.folder', 'oneToMany', 'plugin::upload.folder'>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'plugin::upload.folder', 'oneToOne', 'admin::user'> &
      Attribute.Private
    files: Attribute.Relation<'plugin::upload.folder', 'oneToMany', 'plugin::upload.file'>
    name: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 1
        },
        number
      >
    parent: Attribute.Relation<'plugin::upload.folder', 'manyToOne', 'plugin::upload.folder'>
    path: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 1
        },
        number
      >
    pathId: Attribute.Integer & Attribute.Required & Attribute.Unique
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'plugin::upload.folder', 'oneToOne', 'admin::user'> &
      Attribute.Private
  }
}

export interface PluginUsersPermissionsPermission extends Schema.CollectionType {
  collectionName: 'up_permissions'
  info: {
    description: ''
    displayName: 'Permission'
    name: 'permission'
    pluralName: 'permissions'
    singularName: 'permission'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    action: Attribute.String & Attribute.Required
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<
      'plugin::users-permissions.permission',
      'oneToOne',
      'admin::user'
    > &
      Attribute.Private
    role: Attribute.Relation<
      'plugin::users-permissions.permission',
      'manyToOne',
      'plugin::users-permissions.role'
    >
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<
      'plugin::users-permissions.permission',
      'oneToOne',
      'admin::user'
    > &
      Attribute.Private
  }
}

export interface PluginUsersPermissionsRole extends Schema.CollectionType {
  collectionName: 'up_roles'
  info: {
    description: ''
    displayName: 'Role'
    name: 'role'
    pluralName: 'roles'
    singularName: 'role'
  }
  pluginOptions: {
    'content-manager': {
      visible: false
    }
    'content-type-builder': {
      visible: false
    }
  }
  attributes: {
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'plugin::users-permissions.role', 'oneToOne', 'admin::user'> &
      Attribute.Private
    description: Attribute.String
    name: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        minLength: 3
      }>
    permissions: Attribute.Relation<
      'plugin::users-permissions.role',
      'oneToMany',
      'plugin::users-permissions.permission'
    >
    type: Attribute.String & Attribute.Unique
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'plugin::users-permissions.role', 'oneToOne', 'admin::user'> &
      Attribute.Private
    users: Attribute.Relation<
      'plugin::users-permissions.role',
      'oneToMany',
      'plugin::users-permissions.user'
    >
  }
}

export interface PluginUsersPermissionsUser extends Schema.CollectionType {
  collectionName: 'up_users'
  info: {
    description: ''
    displayName: 'User'
    name: 'user'
    pluralName: 'users'
    singularName: 'user'
  }
  options: {
    draftAndPublish: false
    timestamps: true
  }
  attributes: {
    blocked: Attribute.Boolean & Attribute.DefaultTo<false>
    cms_access: Attribute.Boolean & Attribute.DefaultTo<false>
    cms_admin_user_id: Attribute.Integer & Attribute.Private & Attribute.Unique
    confirmationToken: Attribute.String & Attribute.Private
    confirmed: Attribute.Boolean & Attribute.DefaultTo<false>
    createdAt: Attribute.DateTime
    createdBy: Attribute.Relation<'plugin::users-permissions.user', 'oneToOne', 'admin::user'> &
      Attribute.Private
    email: Attribute.Email &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        minLength: 6
      }>
    first_name: Attribute.String &
      Attribute.SetMinMaxLength<{
        maxLength: 80
      }>
    job_title: Attribute.String &
      Attribute.SetMinMaxLength<{
        maxLength: 120
      }>
    last_name: Attribute.String &
      Attribute.SetMinMaxLength<{
        maxLength: 80
      }>
    password: Attribute.Password &
      Attribute.Private &
      Attribute.SetMinMaxLength<{
        minLength: 6
      }>
    provider: Attribute.String
    resetPasswordToken: Attribute.String & Attribute.Private
    role: Attribute.Relation<
      'plugin::users-permissions.user',
      'manyToOne',
      'plugin::users-permissions.role'
    >
    updatedAt: Attribute.DateTime
    updatedBy: Attribute.Relation<'plugin::users-permissions.user', 'oneToOne', 'admin::user'> &
      Attribute.Private
    username: Attribute.String &
      Attribute.Required &
      Attribute.Unique &
      Attribute.SetMinMaxLength<{
        minLength: 3
      }>
  }
}

declare module '@strapi/types' {
  export module Shared {
    export interface ContentTypes {
      'admin::api-token': AdminApiToken
      'admin::api-token-permission': AdminApiTokenPermission
      'admin::permission': AdminPermission
      'admin::role': AdminRole
      'admin::transfer-token': AdminTransferToken
      'admin::transfer-token-permission': AdminTransferTokenPermission
      'admin::user': AdminUser
      'api::album.album': ApiAlbumAlbum
      'api::audio-track.audio-track': ApiAudioTrackAudioTrack
      'api::audit-log.audit-log': ApiAuditLogAuditLog
      'api::bot-quiz-question.bot-quiz-question': ApiBotQuizQuestionBotQuizQuestion
      'api::bot-quiz-result.bot-quiz-result': ApiBotQuizResultBotQuizResult
      'api::bot-setting.bot-setting': ApiBotSettingBotSetting
      'api::category.category': ApiCategoryCategory
      'api::event.event': ApiEventEvent
      'api::leader.leader': ApiLeaderLeader
      'api::news-article.news-article': ApiNewsArticleNewsArticle
      'api::notification.notification': ApiNotificationNotification
      'api::photo.photo': ApiPhotoPhoto
      'api::profile.profile': ApiProfileProfile
      'api::story.story': ApiStoryStory
      'api::submission.submission': ApiSubmissionSubmission
      'api::tag.tag': ApiTagTag
      'api::video.video': ApiVideoVideo
      'plugin::content-releases.release': PluginContentReleasesRelease
      'plugin::content-releases.release-action': PluginContentReleasesReleaseAction
      'plugin::i18n.locale': PluginI18NLocale
      'plugin::upload.file': PluginUploadFile
      'plugin::upload.folder': PluginUploadFolder
      'plugin::users-permissions.permission': PluginUsersPermissionsPermission
      'plugin::users-permissions.role': PluginUsersPermissionsRole
      'plugin::users-permissions.user': PluginUsersPermissionsUser
    }
  }
}
