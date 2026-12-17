import { expect, test } from './fixtures.js'
import { promptMapReviewerCatDenied, promptMapReviewerAllDenied, promptMapApplicantAcceptance, promptMapReviewerNonBlocking } from './complex.promptdata.js'
import { getState, application, requirement, answerAvailable, requestAction, applicationAction, expectAction, expectRefused, seededPeriodId, submitQualifiedRequest, finishBlockingWorkflow, updatePromptMutation } from './complex.flow.js'

/**
 * Non-blocking does not mean optional. A request cannot reach COMPLETE until every non-blocking requirement on every
 * application has resolved to something other than PENDING - including an application denied during review, because
 * the audit of the reviewer's work is needed whether or not the applicant was approved. Only an application screened
 * out before submission skips non-blocking workflow.
 *
 * In the complex demo only the cat program carries a non-blocking stage (confirm_cat_microchip_service_workflow), so the
 * cat application is the one denied in review here. Foster shares the cat review requirement, so it is denied along with
 * it; it has only a blocking stage, which makes it the control - denied, but with nothing non-blocking owed. The
 * pre-submission exception is not exercised in this demo: every pre-submission requirement that can disqualify is shared
 * by all three programs, so screening the cat out would screen the whole request out and it could never be submitted.
 */

const cat = 'adopt_a_cat_program'
const dog = 'adopt_a_dog_program'
const foster = 'foster_a_pet_program'

test.describe.serial('Non-blocking workflow is owed by an application denied in review', { tag: '@complex' }, () => {
  let appRequestId = 0

  test('Applicant - qualify for all three programs and submit', async ({ adminRequest, applicantRequest }) => {
    appRequestId = await submitQualifiedRequest(applicantRequest.graphql, 'applicant', await seededPeriodId(adminRequest.graphql))
  })

  test('Reviewer - deny the cat application (and with it foster), approve the dog', async ({ reviewerRequest }) => {
    await answerAvailable(reviewerRequest.graphql, appRequestId, promptMapReviewerCatDenied)
    const state = await getState(reviewerRequest.graphql, appRequestId)
    for (const denied of [cat, foster]) {
      expect(application(state, denied).status, denied).toEqual('INELIGIBLE')
      expect(application(state, denied).ineligiblePhase, denied).toEqual('APPROVAL')
    }
    expect(application(state, dog).status).toEqual('ELIGIBLE')
    for (const app of state.applications) expect(app.phase, app.programKey).toEqual('READY_FOR_WORKFLOW')
  })

  test('Reviewer - with no blocking stage, "Mark review complete" sits on the review panel and never on a non-blocking stage', async ({ reviewerPage }) => {
    // the cat program's only stage is non-blocking and is not advanced, so the advance out of review belongs to the last review panel
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${cat}`)
    // it lands the program on 'Review complete', so it is named for that rather than "Mark complete"
    const markComplete = reviewerPage.getByRole('button', { name: 'Mark review complete', exact: true })
    await expect(reviewerPage.getByRole('button', { name: 'Mark complete', exact: true })).toHaveCount(0)
    await expect(reviewerPage.locator('[id="review-section-reviewer"]').locator(markComplete)).toHaveCount(1)
    await expect(markComplete).toHaveCount(1)
    await expect(reviewerPage.locator('[id^="review-section-stage:"]')).not.toHaveCount(0)
    await expect(reviewerPage.locator('[id^="review-section-stage:"]').locator(markComplete)).toHaveCount(0)
  })

  test('Reviewer - walk every application through blocking workflow and complete the review', async ({ reviewerRequest }) => {
    await finishBlockingWorkflow(reviewerRequest.graphql, appRequestId)
    await expectAction(reviewerRequest.graphql, 'completeReview', requestAction('completeReview'), { appRequestId })
    expect((await getState(reviewerRequest.graphql, appRequestId)).phase).toEqual('ACCEPTANCE')
  })

  test('Applicant - accept the offer, which starts non-blocking workflow', async ({ applicantRequest }) => {
    await answerAvailable(applicantRequest.graphql, appRequestId, promptMapApplicantAcceptance)
    expect((await getState(applicantRequest.graphql, appRequestId)).status).toEqual('READY_TO_ACCEPT')
    await expectAction(applicantRequest.graphql, 'acceptOffer', requestAction('acceptOffer'), { appRequestId })
    const state = await getState(applicantRequest.graphql, appRequestId)
    expect(state.phase).toEqual('WORKFLOW_NONBLOCKING')
    expect(application(state, dog).status).toEqual('ACCEPTED')
    // a denial that predates the offer is not a declined offer: the acceptance phase must not relabel it
    for (const denied of [cat, foster]) {
      expect(application(state, denied).status, denied).toEqual('INELIGIBLE')
      expect(application(state, denied).ineligiblePhase, denied).toEqual('APPROVAL')
    }
  })

  test('Reviewer - the denied application still owes its non-blocking stage, so the request cannot complete', async ({ reviewerRequest }) => {
    const state = await getState(reviewerRequest.graphql, appRequestId)
    // dog and foster have no non-blocking stage, so there is nothing for a reviewer to mark complete: they are complete already
    for (const other of [dog, foster]) {
      expect(application(state, other).phase, other).toEqual('COMPLETE')
      expect(application(state, other).actions.completeApplication, other).toEqual(false)
      expect(application(state, other).actions.reopenApplication, other).toEqual(false)
    }
    // the denied cat is held by its PENDING non-blocking requirement, whose prompt is open to the reviewer
    expect(application(state, cat).phase).toEqual('WORKFLOW_NONBLOCKING')
    expect(application(state, cat).actions.completeApplication).toEqual(false)
    const microchip = requirement(state, cat, 'confirm_cat_microchip_service_workflow_req')
    expect(microchip.status).toEqual('PENDING')
    expect(microchip.prompts.find(p => p.key === 'confirm_cat_microchip_service_prompt')?.visibility).toEqual('AVAILABLE')
    // mayCompleteRequest is readyToComplete plus permission, and the reviewer has the permission
    expect(state.actions.completeRequest).toEqual(false)
    await expectRefused(reviewerRequest.graphql, 'completeRequest', requestAction('completeRequest'), { appRequestId })
  })

  test('The pending non-blocking requirement\'s reason is the reviewer\'s, never the applicant\'s program status reason', async ({ reviewerRequest, applicantRequest }) => {
    const pendingReason = 'Do not complete this request until the microchip service is confirmed.'
    const reviewerState = await getState(reviewerRequest.graphql, appRequestId)
    expect(requirement(reviewerState, cat, 'confirm_cat_microchip_service_workflow_req').statusReason).toEqual(pendingReason)
    expect(application(reviewerState, cat).statusReason).toEqual(pendingReason)
    // eligibility was settled in review, so this reason explains nothing about the applicant's status: it tells a reviewer what is still owed
    const applicantState = await getState(applicantRequest.graphql, appRequestId)
    expect(application(applicantState, cat).phase).toEqual('WORKFLOW_NONBLOCKING')
    expect(application(applicantState, cat).statusReason).toBeNull()
    expect(requirement(applicantState, cat, 'confirm_cat_microchip_service_workflow_req').statusReason).toBeNull()
    // only non-blocking workflow is withheld: the denial the review produced still shows on its own requirement
    expect(application(applicantState, cat).requirements.some(r => r.status === 'DISQUALIFYING')).toEqual(true)
  })

  test('Reviewer - answering the non-blocking stage makes the program ready to be marked complete, still editable', async ({ reviewerRequest }) => {
    await answerAvailable(reviewerRequest.graphql, appRequestId, promptMapReviewerNonBlocking)
    const state = await getState(reviewerRequest.graphql, appRequestId)
    const microchip = requirement(state, cat, 'confirm_cat_microchip_service_workflow_req')
    expect(microchip.status).toEqual('MET')
    expect(application(state, cat).phase).toEqual('READY_TO_COMPLETE')
    expect(application(state, cat).actions.completeApplication).toEqual(true)
    expect(application(state, cat).actions.reopenApplication).toEqual(false)
    expect(microchip.prompts.find(p => p.key === 'confirm_cat_microchip_service_prompt')?.actions.update).toEqual(true)
    // ready is not marked: the request waits for every program to be marked complete
    expect(state.actions.completeRequest).toEqual(false)
    await expectRefused(reviewerRequest.graphql, 'completeRequest', requestAction('completeRequest'), { appRequestId })
    // non-blocking workflow is not advanced like blocking workflow is
    await expectRefused(reviewerRequest.graphql, 'advanceWorkflow', applicationAction('advanceWorkflow'), { applicationId: application(state, cat).id })
  })

  test('Reviewer - marking the last program complete locks its non-blocking answers and completes the request with it', async ({ reviewerRequest }) => {
    let state = await getState(reviewerRequest.graphql, appRequestId)
    const catId = application(state, cat).id
    await expectAction(reviewerRequest.graphql, 'completeApplication', applicationAction('completeApplication'), { applicationId: catId })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(application(state, cat).phase).toEqual('COMPLETE')
    expect(application(state, cat).actions.completeApplication).toEqual(false)
    // the request is complete, so the program is reopened through the request, not on its own
    expect(application(state, cat).actions.reopenApplication).toEqual(false)
    const prompt = requirement(state, cat, 'confirm_cat_microchip_service_workflow_req').prompts.find(p => p.key === 'confirm_cat_microchip_service_prompt')!
    expect(prompt.actions.update).toEqual(false)
    await expectRefused(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: promptMapReviewerNonBlocking.get(prompt.key)!.values().next().value })
    // every program is complete, so the request completed in the same step: there is no separate finalize
    expect(state.phase).toEqual('COMPLETE')
    expect(state.actions.completeRequest).toEqual(false)
    await expectRefused(reviewerRequest.graphql, 'completeRequest', requestAction('completeRequest'), { appRequestId })
    // the cat program has a stage to reopen, so review is reached by stepping back through it
    expect(state.actions.returnToNonBlocking).toEqual(true)
    expect(state.actions.returnToOffer).toEqual(false)
  })

  test('Reviewer - reopening program tasks makes the non-blocking answers editable again and holds the request', async ({ reviewerRequest }) => {
    await expectAction(reviewerRequest.graphql, 'returnToNonBlocking', requestAction('returnToNonBlocking'), { appRequestId })
    const state = await getState(reviewerRequest.graphql, appRequestId)
    expect(state.phase).toEqual('WORKFLOW_NONBLOCKING')
    expect(application(state, cat).phase).toEqual('READY_TO_COMPLETE')
    const prompt = requirement(state, cat, 'confirm_cat_microchip_service_workflow_req').prompts.find(p => p.key === 'confirm_cat_microchip_service_prompt')!
    expect(prompt.actions.update).toEqual(true)
    await expectAction(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: promptMapReviewerNonBlocking.get(prompt.key)!.values().next().value })
    expect(state.actions.completeRequest).toEqual(false)
    // the non-blocking workflow is no longer finished, so there is nothing for the request-level reopen to undo
    expect(state.actions.returnToNonBlocking).toEqual(false)
    await expectRefused(reviewerRequest.graphql, 'returnToNonBlocking', requestAction('returnToNonBlocking'), { appRequestId })
    // a program that completed on its own was never marked, so it cannot be reopened
    await expectRefused(reviewerRequest.graphql, 'reopenApplication', applicationAction('reopenApplication'), { applicationId: application(state, dog).id })
  })

  test('A warning from the reviewer\'s non-blocking requirement never reaches the applicant', async ({ reviewerRequest, applicantRequest }) => {
    const warningReason = 'Microchip service was confirmed without any details.'
    const key = 'confirm_cat_microchip_service_workflow_req'
    let state = await getState(reviewerRequest.graphql, appRequestId)
    const prompt = requirement(state, cat, key).prompts.find(p => p.key === 'confirm_cat_microchip_service_prompt')!
    const passing = promptMapReviewerNonBlocking.get(prompt.key)!.values().next().value
    await expectAction(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: { serviceDate: passing.serviceDate } })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(requirement(state, cat, key).status).toEqual('WARNING')
    expect(requirement(state, cat, key).statusReason).toEqual(warningReason)
    expect(application(state, cat).phase).toEqual('READY_TO_COMPLETE')
    // non-blocking workflow is reviewer-side follow-up and audit: whatever it concludes, the applicant reads the
    // requirement as pending with no reason, and it cannot surface through the program's status reason either
    const applicantState = await getState(applicantRequest.graphql, appRequestId)
    expect(requirement(applicantState, cat, key).status).toEqual('PENDING')
    expect(requirement(applicantState, cat, key).statusReason).toBeNull()
    expect(application(applicantState, cat).statusReason).toBeNull()
    // put the passing answer back for the completion below
    await expectAction(reviewerRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: passing })
    expect(requirement(await getState(reviewerRequest.graphql, appRequestId), cat, key).status).toEqual('MET')
  })

  test('Reviewer - with every program marked complete the request completes, and nothing can be reopened per program', async ({ reviewerRequest }) => {
    let state = await getState(reviewerRequest.graphql, appRequestId)
    await expectAction(reviewerRequest.graphql, 'completeApplication', applicationAction('completeApplication'), { applicationId: application(state, cat).id })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(state.phase).toEqual('COMPLETE')
    // one accepted application makes the request ACCEPTED; the denied ones must not drag it to NOT_ACCEPTED
    expect(state.status).toEqual('ACCEPTED')
    for (const app of state.applications) {
      expect(app.phase, app.programKey).toEqual('COMPLETE')
      expect(app.actions.reopenApplication, app.programKey).toEqual(false)
    }
    expect(requirement(state, cat, 'confirm_cat_microchip_service_workflow_req').prompts.find(p => p.key === 'confirm_cat_microchip_service_prompt')?.actions.update).toEqual(false)
  })

  test('Reviewer - reopening program tasks on the completed request reopens only the program with a non-blocking stage', async ({ reviewerRequest }) => {
    let state = await getState(reviewerRequest.graphql, appRequestId)
    expect(state.actions.returnToNonBlocking).toEqual(true)
    await expectAction(reviewerRequest.graphql, 'returnToNonBlocking', requestAction('returnToNonBlocking'), { appRequestId })
    state = await getState(reviewerRequest.graphql, appRequestId)
    expect(state.phase).toEqual('WORKFLOW_NONBLOCKING')
    expect(application(state, cat).phase).toEqual('READY_TO_COMPLETE')
    for (const other of state.applications.filter(a => a.programKey !== cat)) expect(other.phase, other.programKey).toEqual('COMPLETE')
    expect(requirement(state, cat, 'confirm_cat_microchip_service_workflow_req').prompts.find(p => p.key === 'confirm_cat_microchip_service_prompt')?.actions.update).toEqual(true)
    // a program is open again, so the action has nothing more to do until it is marked complete
    expect(state.actions.returnToNonBlocking).toEqual(false)
    expect(state.actions.completeRequest).toEqual(false)
  })
})

test.describe.serial('A request denied entirely in review reads Ineligible, not Offer declined', { tag: '@complex' }, () => {
  let appRequestId = 0

  test('Applicant2 - qualify for all three programs and submit', async ({ adminRequest, applicant2Request }) => {
    appRequestId = await submitQualifiedRequest(applicant2Request.graphql, 'applicant2', await seededPeriodId(adminRequest.graphql))
  })

  test('Reviewer - deny every application in review', async ({ reviewerRequest }) => {
    await answerAvailable(reviewerRequest.graphql, appRequestId, promptMapReviewerAllDenied)
    const state = await getState(reviewerRequest.graphql, appRequestId)
    for (const app of state.applications) {
      expect(app.status, app.programKey).toEqual('INELIGIBLE')
      expect(app.ineligiblePhase, app.programKey).toEqual('APPROVAL')
      expect(app.phase, app.programKey).toEqual('READY_FOR_WORKFLOW')
    }
  })

  test('Reviewer - finish blocking workflow and complete the review', async ({ reviewerRequest }) => {
    await finishBlockingWorkflow(reviewerRequest.graphql, appRequestId)
    await expectAction(reviewerRequest.graphql, 'completeReview', requestAction('completeReview'), { appRequestId })
  })

  test('The request is Ineligible (NOT_APPROVED) and every application stays denied at APPROVAL', async ({ reviewerRequest }) => {
    const state = await getState(reviewerRequest.graphql, appRequestId)
    // the period has an acceptance phase, so the request enters it even though there is nothing to offer
    expect(state.phase).toEqual('ACCEPTANCE')
    for (const app of state.applications) {
      expect(app.status, app.programKey).toEqual('INELIGIBLE')
      expect(app.ineligiblePhase, app.programKey).toEqual('APPROVAL')
    }
    // NOT_ACCEPTED means the applicant declined an offer; nobody here was offered anything
    expect(state.status).toEqual('NOT_APPROVED')
  })
})
