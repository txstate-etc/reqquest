import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, getState, requestAction, updatePromptMutation, type Graphql } from './complex.flow.js'
import { CONFIRM_REASON_START, correctionsState, previewImpact, row, rows, savePrompt, saveRefused, saveRejected } from './corrections.flow.js'

/**
 * The incident response lab in Application Management & Support. `incident_tools_prompt` is shown under
 * incident_response_req and also read, without being shown, by on_call_rotation_req - so it is read by more than one
 * applicant requirement and cannot be corrected while the request stays in review. `incident_response_prompt` is read by
 * incident_response_req alone and goes back as an ordinary targeted correction; answering it Yes is what reaches the
 * tools question.
 *
 *   1. A reviewer who sends the tools answer back is told the request has to be returned to the applicant.
 *   2. A correction that brings back an earlier tools answer lets the applicant confirm it but not change it.
 *   3. A correction that reveals a tools question never answered leaves it for the applicant after a return.
 */
const tools = 'incident_tools_prompt'
const incident = 'incident_response_prompt'
const assessment = 'assess_incident_response_prompt'
const program = 'application_management_support'
const handled = { handledIncidents: true, describeIncident: 'Joined the bridge for a database failover and rolled back the bad release.' }
const toolsAnswer = { tools: 'PagerDuty, Grafana' }
const optOut = { optOut: true, optInUnderstand: false, optOutUnderstand: true }
const optOutPromptKeys = ['operations_infrastructure_opt_out_prompt', 'software_dev_opt_out_prompt', 'project_management_opt_out_prompt', 'help_desk_opt_out_prompt']
const baseAnswers: [string, Map<string, any>][] = [
  ['pre_qual_prompt', new Map([['pass', { gpa: 3.5, availability: true, acknowledgeExpectations: true }]])],
  ['pre_qual_user_info_prompt', new Map([['pass', { correct: true }]])],
  ['future_communication_opt_in_prompt', new Map([['pass', { optIn: true }]])],
  ['help_desk_weekend_availability_prompt', new Map([['pass', { weekendAvailable: true }]])],
  ['technical_troubleshooting_prompt', new Map([['pass', { describeTechincalTroubleshooting: 'Bisected the failing deploy until one commit remained.', hadOutsideHelp: false }]])],
  ['support_communication_prompt', new Map([['pass', { describeSupportCommunication: 'Walked a user through a password reset by phone.' }]])],
  ['maintain_sys_documentation_prompt', new Map([['pass', { maintainSysDocumentation: false }]])],
  // no multipart parts are sent, so preProcessData stores the upload info as-is
  ['reccomendation_letter_prompt', new Map([['pass', { reccomendationLetter: { _type: 'UploadInfo', multipartIndex: 0, name: 'letter.pdf', mime: 'application/pdf', size: 1024 } }]])]
]

const timeZone = 'America/Chicago'
const openDate = '2025-07-01T00:00:00.000-05:00'
const closeDate = DateTime.now().plus({ days: 1 }).setZone(timeZone).set({ millisecond: 0 }).toISO()

// the rc demo seeds 'Period 1' and 'Period 2' (demos/src/rc/testdata.ts), so these carry on from 3
async function createPeriod (graphql: Graphql, name: string, code: string) {
  const { createPeriod } = await graphql<{ createPeriod: { period: { id: string } } }>(`
    mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
      createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
    }
  `, { name, code, openDate, closeDate })
  const periodId = String(createPeriod.period.id)
  await graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })
  return periodId
}

/** apply to Application Management & Support only, answering the incident lab as given, and submit */
async function submitRequest (graphql: Graphql, periodId: string, incidentAnswers: [string, Map<string, any>][], beforeSubmit?: (appRequestId: number) => Promise<void>) {
  const { createAppRequest } = await graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
    mutation ($login: String!, $periodId: ID!) {
      createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
    }
  `, { login: 'applicant', periodId })
  expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
  const appRequestId = createAppRequest.appRequest!.id
  await answerAvailable(graphql, appRequestId, new Map([...baseAnswers, ...incidentAnswers]))
  const state = await getState(graphql, appRequestId)
  for (const key of optOutPromptKeys) {
    const prompt = state.applications.flatMap(a => a.requirements.flatMap(r => r.prompts)).find(p => p.key === key)!
    await expectAction(graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: optOut })
  }
  await beforeSubmit?.(appRequestId)
  await expectAction(graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  return appRequestId
}

test.describe.serial('A reviewer who sends back an answer two requirements read must return the request', { tag: '@rc' }, () => {
  let appRequestId = 0

  test('Applicant - handled incidents, lists tools, joins the rotation, submits', async ({ adminRequest, applicantRequest }) => {
    const periodId = await createPeriod(adminRequest.graphql, 'Period 3 - Incident return', 'INCIDENT_RETURN')
    appRequestId = await submitRequest(applicantRequest.graphql, periodId, [
      [incident, new Map([['pass', handled]])],
      [tools, new Map([['pass', toolsAnswer]])],
      ['on_call_rotation_prompt', new Map([['pass', { joinRotation: true }]])]
    ])
  })

  test('Reviewer - the tools answer cannot go back as a targeted correction', async ({ reviewerRequest }) => {
    await savePrompt(reviewerRequest.graphql, appRequestId, assessment, { incidentsCredible: true, toolsVerified: false })
    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    for (const prompt of rows(state, tools)) expect(prompt.invalidated).toEqual(true)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([[tools, 'NEEDS_RETURN']])
    expect(state.actions.requestCorrections).toEqual(false)
    expect(row(state, assessment).correctionsCaused).toContainEqual(expect.objectContaining({ promptKey: tools, requiresReturn: true }))
  })

  test('Reviewer - the screen says the request must be returned', async ({ reviewerPage }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${program}`)
    const caused = reviewerPage.locator('.corrections-caused')
    await expect(caused).toContainText('Applicant correction required')
    await expect(caused).toContainText('Return the request to the applicant')
    await expect(caused.locator('.corrections-caused-notified')).toHaveText('No')
    await expect(reviewerPage.locator('.corrections-outstanding')).toContainText('Return to applicant required')
    await expect(reviewerPage.locator('#complete-program-tasks')).toContainText('1 answer needs correction by the applicant. Return the request to the applicant to have it changed.')
  })

  test('Applicant - changes it as usual once the request is returned', async ({ reviewerRequest, applicantRequest }) => {
    await saveRefused(applicantRequest.graphql, appRequestId, tools, { tools: 'Datadog' })
    await expectAction(reviewerRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    await savePrompt(applicantRequest.graphql, appRequestId, tools, { tools: 'Datadog' })
  })
})

test.describe.serial('A correction that brings back an earlier shared answer lets the applicant confirm it, not change it', { tag: '@rc' }, () => {
  let appRequestId = 0

  test('Applicant - lists tools, then says they never handled an incident and submits', async ({ adminRequest, applicantRequest }) => {
    const periodId = await createPeriod(adminRequest.graphql, 'Period 4 - Incident confirm', 'INCIDENT_CONFIRM')
    appRequestId = await submitRequest(applicantRequest.graphql, periodId, [
      [incident, new Map([['pass', handled]])],
      [tools, new Map([['pass', toolsAnswer]])],
      ['on_call_rotation_prompt', new Map([['pass', { joinRotation: true }]])]
    ], async id => {
      // the tools answer stays on file, out of reach
      await savePrompt(applicantRequest.graphql, id, incident, { handledIncidents: false })
    })
  })

  test('Reviewer - sends the incident answer back as a targeted correction', async ({ reviewerRequest }) => {
    await savePrompt(reviewerRequest.graphql, appRequestId, assessment, { incidentsCredible: false })
    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([[incident, 'NOT_CORRECTED']])
    await expectAction(reviewerRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
  })

  test('Applicant - correcting it brings the tools answer back to be confirmed', async ({ applicantRequest }) => {
    const impact = await previewImpact(applicantRequest.graphql, appRequestId, incident, handled)
    expect(impact?.confirmPrompts.map(p => p.promptKey)).toEqual([tools])
    expect(impact?.needsReturnPrompts).toEqual([])

    await savePrompt(applicantRequest.graphql, appRequestId, incident, handled)
    const prompt = row(await correctionsState(applicantRequest.graphql, appRequestId), tools)
    expect(prompt.invalidatedReason).toContain(CONFIRM_REASON_START)
    expect(prompt.actions.update).toEqual(true)
    expect(prompt.actions.confirmOnly).toEqual(true)
  })

  test('Applicant - the corrections screen says the answer can only be confirmed', async ({ applicantRequest, applicantPage }) => {
    const prompt = row(await correctionsState(applicantRequest.graphql, appRequestId), tools)
    await applicantPage.goto(`/requests/${appRequestId}/corrections/${prompt.id}`)
    await expect(applicantPage.getByText('Confirm this answer')).toBeVisible()
  })

  test('Applicant - can confirm it but not change it, and confirming sets nothing off', async ({ applicantRequest, reviewerRequest }) => {
    const messages = await saveRejected(applicantRequest.graphql, appRequestId, tools, { tools: 'Datadog' })
    expect(messages.join(' ')).toContain('can only be confirmed')

    await savePrompt(applicantRequest.graphql, appRequestId, tools, toolsAnswer, { overrideInvalidated: true })
    const applicant = await correctionsState(applicantRequest.graphql, appRequestId)
    for (const prompt of rows(applicant, tools)) expect(prompt.invalidated).toEqual(false)
    expect(applicant.correctionsRequestedAt).toBeNull()
    // the corrected incident answer sent the assessment back; the confirmation, whose own invalidUponChange names the
    // same assessment, must not have run it - so the assessment is still attributed to the correction
    for (const prompt of rows(await correctionsState(reviewerRequest.graphql, appRequestId), assessment)) {
      expect(prompt.invalidated).toEqual(true)
      expect(prompt.invalidatedByPromptKey).toEqual(incident)
    }
  })
})

test.describe.serial('A correction that reveals a shared question never answered needs a return', { tag: '@rc' }, () => {
  let appRequestId = 0

  test('Applicant - never handled an incident, so is never asked about tools, and submits', async ({ adminRequest, applicantRequest }) => {
    const periodId = await createPeriod(adminRequest.graphql, 'Period 5 - Incident reveal', 'INCIDENT_REVEAL')
    appRequestId = await submitRequest(applicantRequest.graphql, periodId, [
      [incident, new Map([['pass', { handledIncidents: false }]])],
      ['on_call_rotation_prompt', new Map([['pass', { joinRotation: false }]])]
    ])
  })

  test('Reviewer - sends the incident answer back and releases it', async ({ reviewerRequest }) => {
    await savePrompt(reviewerRequest.graphql, appRequestId, assessment, { incidentsCredible: false })
    await expectAction(reviewerRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
  })

  test('Applicant - is warned the tools question will need a return, and saving closes the release', async ({ applicantRequest }) => {
    const impact = await previewImpact(applicantRequest.graphql, appRequestId, incident, handled)
    expect(impact?.needsReturnPrompts.map(p => p.promptKey)).toEqual([tools])
    expect(impact?.newPrompts).toEqual([])

    await savePrompt(applicantRequest.graphql, appRequestId, incident, handled)
    const applicant = await correctionsState(applicantRequest.graphql, appRequestId)
    expect(applicant.phase).toEqual('SUBMITTED')
    // nothing left the applicant can act on in the release
    expect(applicant.correctionsRequestedAt).toBeNull()
    await saveRefused(applicantRequest.graphql, appRequestId, tools, toolsAnswer)
  })

  test('Reviewer - sees the tools question needs a return, returns it, and the applicant answers it', async ({ reviewerRequest, applicantRequest }) => {
    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([[tools, 'NEEDS_RETURN']])
    expect(state.actions.requestCorrections).toEqual(false)
    await expectAction(reviewerRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    await savePrompt(applicantRequest.graphql, appRequestId, tools, toolsAnswer)
  })
})

test.describe.serial('A shared answer sent back while out of the applicant\'s reach still needs a return', { tag: '@rc' }, () => {
  const troubleshooting = 'technical_troubleshooting_prompt'
  let appRequestId = 0

  test('Applicant - lists tools, then says they never handled an incident and submits', async ({ adminRequest, applicantRequest }) => {
    const periodId = await createPeriod(adminRequest.graphql, 'Period 6 - Incident hidden', 'INCIDENT_HIDDEN')
    appRequestId = await submitRequest(applicantRequest.graphql, periodId, [
      [incident, new Map([['pass', handled]])],
      [tools, new Map([['pass', toolsAnswer]])],
      ['on_call_rotation_prompt', new Map([['pass', { joinRotation: true }]])]
    ], async id => {
      // the tools answer stays on file, out of reach
      await savePrompt(applicantRequest.graphql, id, incident, { handledIncidents: false })
    })
  })

  test('Reviewer - a targeted correction alone can be requested', async ({ reviewerRequest }) => {
    await savePrompt(reviewerRequest.graphql, appRequestId, 'assess_technical_troubleshooting_prompt', { demonstrateTechincalTroubleshooting: false, complexity: 1 })
    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([[troubleshooting, 'NOT_CORRECTED']])
    expect(state.actions.requestCorrections).toEqual(true)
  })

  test('Reviewer - sending the hidden tools answer back takes precedence and blocks the targeted release', async ({ reviewerRequest }) => {
    await savePrompt(reviewerRequest.graphql, appRequestId, assessment, { incidentsCredible: true, toolsVerified: false })
    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    // out of reach, so it awaits no correction and holds nothing - but the reviewer was told it needs a return
    for (const prompt of rows(state, tools)) expect(prompt.awaitingCorrection).toEqual(false)
    expect(row(state, assessment).correctionsCaused).toContainEqual(expect.objectContaining({ promptKey: tools, requiresReturn: true }))
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([[troubleshooting, 'NOT_CORRECTED'], [tools, 'NEEDS_RETURN']])
    expect(state.correctionsOutstanding.find(c => c.promptKey === tools)?.programsHeld).toEqual([])
    expect(state.actions.requestCorrections).toEqual(false)
  })

  test('Reviewer - the banner says the request must be returned', async ({ reviewerPage }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${program}`)
    const banner = reviewerPage.locator('.corrections-outstanding')
    await expect(banner).toContainText('Return to applicant required')
    await expect(banner).toContainText('Incident Tools')
    await expect(banner).not.toContainText('Request corrections from applicant')
  })

  test('Reviewer - verifying the tools after all lets the targeted correction go out', async ({ reviewerRequest }) => {
    await savePrompt(reviewerRequest.graphql, appRequestId, assessment, { incidentsCredible: true, toolsVerified: true })
    const state = await correctionsState(reviewerRequest.graphql, appRequestId)
    expect(state.correctionsOutstanding.map(c => [c.promptKey, c.state])).toEqual([[troubleshooting, 'NOT_CORRECTED']])
    expect(state.actions.requestCorrections).toEqual(true)
  })
})
