'use strict'

module.exports = {
  async afterUpdate(event) {
    const status = event.result?.status
    if (!status || !event.params?.data?.status) return

    const submission = await strapi.entityService.findOne(
      'api::submission.submission',
      event.result.id,
      { populate: ['contributor'] },
    )
    const contributorId = submission?.contributor?.id
    if (!contributorId || !status) return

    await strapi.entityService.create('api::notification.notification', {
      data: {
        recipient: contributorId,
        submission: event.result.id,
        title: 'Submission status updated',
        message: `Your submission is now "${status.replace(/_/g, ' ')}".`,
        read: false,
      },
    })
  },
}
