import { expect, test } from './fixtures.js'
import { promptMapReviewerQualified } from './complex.promptdata.js'
import { getState, application, requirement, answerAvailable, requestAction, expectAction, seededPeriodId, submitQualifiedRequest, finishBlockingWorkflow, updatePromptMutation } from './complex.flow.js'

/**
 * Until the result of a review is released, an applicant reads Pending and nothing a reviewer requirement says -
 * not its status, not its reason, and not through the program's status reason or the dashboard card.
 *
 * The window that used to leak is the application phase REVIEW_IN_PROGRESS: a reviewer has answered at least one
 * approval question and another approval requirement is still pending. The cat program has three approval
 * requirements, in this order: residence, cat information, movie lovers. The reviewer answers residence (met) and
 * movie lovers (a warning) and leaves cat information, whose pending reason is worded for the reviewer. The program
 * also carries an automated PREAPPROVAL check that is met, with a reason, as soon as the request is submitted.
 *
 * The mid-review expectations are soft so that one run reports every one of them.
 */
const cat = 'adopt_a_cat_program'
const residenceReq = 'review_applicant_state_residence_app_req'
const catInfoReq = 'review_applicant_cat_info_app_req'
const movieReq = 'review_movie_lover_app_req'
const recordsReq = 'cat_records_check_preapproval_req'
const reviewReqs = [recordsReq, residenceReq, catInfoReq, movieReq]
const warningReason = 'Reviewer was not impressed by the movie answers.'
const recordsReason = 'No prior adoption found in shelter records.'
const pendingReason = 'Reviewer must assess the applicant\'s cat information before approving.'

test.describe.serial('Reviewer output while a program is still in review', { tag: '@complex' }, () => {
  // the seeded period allows one request per applicant and the other complex specs use applicant through applicant10 in it
  test.use({ login: 'applicant11' })
  let appRequestId = 0

  test('Applicant - qualify for every program and submit', async ({ adminRequest, request }) => {
    appRequestId = await submitQualifiedRequest(request.graphql, 'applicant11', await seededPeriodId(adminRequest.graphql))
  })

  test('Baseline - before a reviewer answers anything the applicant reads Pending with no reviewer reason', async ({ request }) => {
    const state = await getState(request.graphql, appRequestId)
    expect(application(state, cat).phase).toEqual('APPROVAL')
    expect(application(state, cat).status).toEqual('PENDING')
    expect(application(state, cat).statusReason).toBeNull()
    for (const key of reviewReqs) {
      expect(requirement(state, cat, key).status, key).toEqual('PENDING')
      expect(requirement(state, cat, key).statusReason, key).toBeNull()
    }
  })

  test('Reviewer - answer residence and movie lovers, leaving cat information pending', async ({ reviewerRequest }) => {
    let state = await getState(reviewerRequest.graphql, appRequestId)
    const promptId = (reqKey: string, promptKey: string) => requirement(state, cat, reqKey).prompts.find(p => p.key === promptKey)!.id
    await expectAction(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: promptId(residenceReq, 'review_applicant_state_residence_info_prompt'), data: { residencyInfoAcceptable: true } })
    await expectAction(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: promptId(movieReq, 'review_movie_lover_answers_prompt'), data: { impressed: false } })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, cat).phase).toEqual('REVIEW_IN_PROGRESS')
    expect(application(state, cat).status).toEqual('PENDING')
    expect(application(state, cat).statusReason).toEqual(pendingReason)
    expect(requirement(state, cat, residenceReq).status).toEqual('MET')
    expect(requirement(state, cat, catInfoReq).status).toEqual('PENDING')
    expect(requirement(state, cat, movieReq).status).toEqual('WARNING')
    expect(requirement(state, cat, movieReq).statusReason).toEqual(warningReason)
    expect(requirement(state, cat, recordsReq).status).toEqual('MET')
    expect(requirement(state, cat, recordsReq).statusReason).toEqual(recordsReason)
  })

  test('Applicant - mid-review, neither the API nor the dashboard card gives away what a reviewer requirement says', async ({ request, loginPage }) => {
    const state = await getState(request.graphql, appRequestId)
    expect.soft(application(state, cat).status, 'program status').toEqual('PENDING')
    expect.soft(application(state, cat).statusReason, 'Application.statusReason').toBeNull()
    expect.soft(requirement(state, cat, movieReq).status, 'warning requirement status').toEqual('PENDING')
    expect.soft(requirement(state, cat, movieReq).statusReason, 'warning requirement reason').toBeNull()
    expect.soft(requirement(state, cat, residenceReq).status, 'met requirement status').toEqual('PENDING')
    expect.soft(requirement(state, cat, catInfoReq).statusReason, 'pending requirement reason').toBeNull()
    expect.soft(requirement(state, cat, recordsReq).status, 'preapproval requirement status').toEqual('PENDING')
    expect.soft(requirement(state, cat, recordsReq).statusReason, 'preapproval requirement reason').toBeNull()
    // in the same test as the API checks: the describe is serial, so a failure above would otherwise skip the card
    await loginPage.goto('/dashboards/applicant')
    await loginPage.getByText('Potential benefits').first().waitFor()
    await expect.soft(loginPage.getByText(warningReason), 'reviewer warning on the card').toHaveCount(0)
    await expect.soft(loginPage.getByText(pendingReason), 'reviewer pending reason on the card').toHaveCount(0)
    await expect.soft(loginPage.getByText(recordsReason), 'preapproval reason on the card').toHaveCount(0)
  })

  test('Reviewer - finish the review and release it', async ({ reviewerRequest }) => {
    // movie lovers already holds its warning answer, and answerAvailable only touches requirements still pending
    await answerAvailable(reviewerRequest.graphql, appRequestId, promptMapReviewerQualified)
    await finishBlockingWorkflow(reviewerRequest.graphql, appRequestId)
    await expectAction(reviewerRequest.graphql, 'completeReview', requestAction('completeReview'), { appRequestId })
    expect((await getState(reviewerRequest.graphql, appRequestId)).phase).toEqual('ACCEPTANCE')
  })

  test('Applicant - once released, the review\'s findings are theirs to read', async ({ request, loginPage }) => {
    const state = await getState(request.graphql, appRequestId)
    expect(application(state, cat).status).toEqual('ELIGIBLE')
    expect(requirement(state, cat, movieReq).status).toEqual('WARNING')
    expect(requirement(state, cat, movieReq).statusReason).toEqual(warningReason)
    expect(requirement(state, cat, residenceReq).status).toEqual('MET')
    expect(requirement(state, cat, recordsReq).status).toEqual('MET')
    expect(requirement(state, cat, recordsReq).statusReason).toEqual(recordsReason)
    // the non-blocking stage is reviewer-side follow-up: it stays pending and silent to the applicant in every phase
    const microchip = requirement(state, cat, 'confirm_cat_microchip_service_workflow_req')
    expect(microchip.status).toEqual('PENDING')
    expect(microchip.statusReason).toBeNull()
    await loginPage.goto('/dashboards/applicant')
    await expect(loginPage.getByText(warningReason).first()).toBeVisible()
  })
})
