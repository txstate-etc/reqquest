import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, expectRefused, requestAction, updatePromptMutation, type Graphql } from './complex.flow.js'
import { activityLog } from './corrections.flow.js'
import { promptMapApplicantQualified } from './default.promptdata.js'

/**
 * A reviewer who sent an applicant answer back for correction can set whether it still has to be corrected
 * (`setCorrectionRequirement`): REQUIRED, NOT_REQUIRED (the reviewer no longer needs it) or NEVER_RECEIVED (the applicant
 * never supplied it). Under either of the last two the answer stays invalidated, so the correction remains on record,
 * but it stops holding its program and is no longer put to the applicant; they differ in what is logged and in the
 * notice staying a warning for NEVER_RECEIVED. NEVER_RECEIVED is only available once the applicant has been told about
 * the correction, by a corrections release or a return that showed it to them. The setting survives a return to the applicant and a reclaim, and
 * raising or clearing the invalidation again resets it to REQUIRED.
 */
const vaccines = 'other_cats_vaccines_prompt'
const review = 'vaccine_review_prompt'
const unsatisfactory = { distemper: { satisfactory: false }, rabies: { satisfactory: true }, felineLeukemia: { satisfactory: true }, felineHIV: { satisfactory: true } }
const satisfactory = { distemper: { satisfactory: true }, rabies: { satisfactory: true }, felineLeukemia: { satisfactory: true }, felineHIV: { satisfactory: true } }

const setRequiredMutation = `
  mutation ($appRequestId: ID!, $promptKey: String!, $requirement: CorrectionRequirement!) {
    setCorrectionRequirement(appRequestId: $appRequestId, promptKey: $promptKey, requirement: $requirement) { success messages { message } }
  }
`

type Requirement = 'REQUIRED' | 'NOT_REQUIRED' | 'NEVER_RECEIVED'
type Prompt = { id: number, key: string, invalidated: boolean, awaitingCorrection: boolean, correctionRequirement: Requirement, correctionsCaused: { promptKey: string, requirement: Requirement, applicantNotifiedAt: string | null }[] }
type State = {
  phase: string
  correctionsRequestedAt: string | null
  awaitingCorrection: boolean
  correctionsOutstanding: { promptKey: string }[]
  actions: { setCorrectionRequirement: boolean, requestCorrections: boolean }
  applications: { programKey: string, awaitingCorrection: boolean }[]
  prompts: Prompt[]
}
async function getState (graphql: Graphql, appRequestId: number): Promise<State> {
  const response = await graphql<{ appRequests?: any[], errors?: { message: string }[] }>(`
    query ($ids: [ID!]) {
      appRequests(filter: { ids: $ids }) {
        phase correctionsRequestedAt awaitingCorrection
        correctionsOutstanding { promptKey }
        actions { setCorrectionRequirement requestCorrections }
        applications { programKey awaitingCorrection requirements { prompts { id key invalidated awaitingCorrection correctionRequirement correctionsCaused { promptKey requirement applicantNotifiedAt } } } }
      }
    }
  `, { ids: [appRequestId] })
  if (!response.appRequests) throw new Error(`state query failed: ${JSON.stringify(response.errors)}`)
  const [appRequest] = response.appRequests
  return { ...appRequest, prompts: appRequest.applications.flatMap((a: any) => a.requirements.flatMap((r: any) => r.prompts)) }
}
function rows (state: State, key: string) {
  const found = state.prompts.filter(p => p.key === key)
  expect(found.length, `${key} should be on the request`).toBeGreaterThan(0)
  return found
}
/** the request as a reviewer sees it under the given setting: only REQUIRED holds anything */
function expectRequirement (state: State, requirement: Requirement) {
  const held = requirement === 'REQUIRED'
  for (const prompt of rows(state, vaccines)) {
    // the record of the correction never goes away with the setting
    expect(prompt.invalidated).toEqual(true)
    expect(prompt.correctionRequirement).toEqual(requirement)
    expect(prompt.awaitingCorrection).toEqual(held)
  }
  expect(state.awaitingCorrection).toEqual(held)
  expect(state.applications.some(a => a.awaitingCorrection)).toEqual(held)
  expect(state.correctionsOutstanding.map(c => c.promptKey)).toEqual(held ? [vaccines] : [])
  expect(rows(state, review)[0].correctionsCaused).toMatchObject([{ promptKey: vaccines, requirement }])
}
/** when the applicant was told about the correction, as the reviewer answer that caused it reports it */
function notifiedAt (state: State) {
  return rows(state, review)[0].correctionsCaused[0].applicantNotifiedAt
}


test.describe.serial('A reviewer can continue without a correction the applicant has not made', { tag: '@default' }, () => {
  const stamp = Date.now()
  const openDate = DateTime.now().setZone('America/Chicago').minus({ days: 1 }).toISO()
  const closeDate = DateTime.now().setZone('America/Chicago').plus({ days: 1 }).toISO()
  let appRequestId = 0

  const doc = (i: number) => ({ _type: 'UploadInfo', name: `doc${i}.pdf`, mime: 'application/pdf', size: 100, multipartIndex: i })
  const answers = new Map<string, Map<string, any>>([
    ...promptMapApplicantQualified,
    ['other_cats_prompt', new Map([['other_cats', { hasOtherCats: true }]])],
    [vaccines, new Map([['docs', { distemperDoc: doc(0), rabiesDoc: doc(1), felineLeukemiaDoc: doc(2), felineHIVDoc: doc(3) }]])]
  ])

  async function saveReview (graphql: Graphql, data: any) {
    const prompt = rows(await getState(graphql, appRequestId), review)[0]
    await expectAction(graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data })
  }

  test('Applicant submits; the reviewer finds a vaccine record unsatisfactory', async ({ suRequest, applicantRequest }) => {
    const { createPeriod } = await suRequest.graphql<{ createPeriod: { period: { id: number } } }>(`
      mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
        createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
      }
    `, { name: `Waive Correction Period ${stamp}`, code: `WAIVE${stamp}`, openDate, closeDate })
    const periodId = createPeriod.period.id
    await suRequest.graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })
    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation CreateAppRequest($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
      }
    `, { login: 'applicant', periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    await answerAvailable(applicantRequest.graphql, appRequestId, answers)
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })

    await saveReview(suRequest.graphql, unsatisfactory)
    const state = await getState(suRequest.graphql, appRequestId)
    expectRequirement(state, 'REQUIRED')
    expect(state.actions.setCorrectionRequirement).toEqual(true)
  })

  test('Applicant - may not decide it themselves', async ({ applicantRequest }) => {
    expect((await getState(applicantRequest.graphql, appRequestId)).actions.setCorrectionRequirement).toEqual(false)
    await expectRefused(applicantRequest.graphql, 'setCorrectionRequirement', setRequiredMutation, { appRequestId, promptKey: vaccines, requirement: 'NOT_REQUIRED' })
  })

  test('Reviewer - an answer that is not awaiting correction cannot be switched', async ({ suRequest }) => {
    await expectRefused(suRequest.graphql, 'setCorrectionRequirement', setRequiredMutation, { appRequestId, promptKey: 'other_cats_prompt', requirement: 'NEVER_RECEIVED' })
  })

  test('Reviewer - before the applicant is told, only "not required" is offered, and it releases the program', async ({ suRequest, suPage }) => {
    // nothing has been released or returned, so the applicant cannot have failed to supply it
    expect(notifiedAt(await getState(suRequest.graphql, appRequestId))).toBeNull()
    await expectRefused(suRequest.graphql, 'setCorrectionRequirement', setRequiredMutation, { appRequestId, promptKey: vaccines, requirement: 'NEVER_RECEIVED' })

    await suPage.goto(`/requests/${appRequestId}/approve/adopt_a_cat_program`)
    const notice = suPage.locator('.corrections-caused')
    const completion = suPage.locator('#complete-program-tasks')
    // one question, so the word "required" in the title is the switch: underlined text until clicked, then a dropdown
    const title = notice.locator('.corrections-caused-title')
    const toggle = title.getByRole('button', { name: 'Make correction required or not' })
    await expect(title).toHaveText('Applicant correction required')
    await expect(toggle).toHaveAttribute('title', 'Make correction required or not')
    await expect(title.locator('select')).toHaveCount(0)
    await expect(completion).toContainText('1 answer needs correction by the applicant')
    await expect(notice).toHaveClass(/bx--inline-notification--warning/)

    // leaving the dropdown without choosing puts the text back unchanged
    await toggle.click()
    await expect(title.locator('select')).toBeFocused()
    await expect(title.locator('option')).toHaveText(['required', 'not required'])
    await title.locator('select').press('Escape')
    await expect(title.locator('select')).toHaveCount(0)
    await expect(toggle).toHaveText('required')

    await toggle.click()
    await title.locator('select').selectOption('NOT_REQUIRED')
    await expect(title.locator('select')).toHaveCount(0)
    await expect(title).toHaveText('Applicant correction not required')
    await expect(notice).toHaveClass(/bx--inline-notification--info/)
    await expect(notice.locator('.corrections-caused-notified')).toHaveText('No')
    await expect(completion).not.toContainText('correction by the applicant')
    await expect(suPage.locator('.corrections-outstanding')).toHaveCount(0)
    expectRequirement(await getState(suRequest.graphql, appRequestId), 'NOT_REQUIRED')
    expect((await activityLog(suRequest.graphql, appRequestId, ['Marked'])).map(entry => entry.description?.split(':')[0])).toEqual(['Correction not required'])
  })

  test('Applicant - is not told about a correction that is not required, in review or once returned', async ({ suRequest, applicantRequest }) => {
    for (const prompt of rows(await getState(applicantRequest.graphql, appRequestId), vaccines)) {
      expect(prompt.invalidated).toEqual(false)
      expect(prompt.correctionRequirement).toEqual('REQUIRED')
    }
    await expectAction(suRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    const returned = await getState(applicantRequest.graphql, appRequestId)
    expect(returned.phase).toEqual('STARTED')
    for (const prompt of rows(returned, vaccines)) expect(prompt.invalidated).toEqual(false)
    // only while the request is in review
    const reviewerView = await getState(suRequest.graphql, appRequestId)
    expect(reviewerView.actions.setCorrectionRequirement).toEqual(false)
    await expectRefused(suRequest.graphql, 'setCorrectionRequirement', setRequiredMutation, { appRequestId, promptKey: vaccines, requirement: 'REQUIRED' })
  })

  test('Reviewer - the decision survives the return and a reclaim', async ({ suRequest }) => {
    const response = await suRequest.graphql<any>('mutation ($appRequestId: ID!) { reclaimFromApplicant(appRequestId: $appRequestId) { success messages { message } } }', { appRequestId })
    expect(response.errors, JSON.stringify(response.errors)).toBeUndefined()
    expect(response.reclaimFromApplicant.success).toEqual(true)
    const state = await getState(suRequest.graphql, appRequestId)
    expect(state.phase).toEqual('SUBMITTED')
    expectRequirement(state, 'NOT_REQUIRED')
    // that return never put the correction in front of the applicant, so it does not count as telling them
    expect(notifiedAt(state)).toBeNull()
  })

  test('Reviewer - switching back to "Required" holds the program again', async ({ suRequest }) => {
    await expectAction(suRequest.graphql, 'setCorrectionRequirement', setRequiredMutation, { appRequestId, promptKey: vaccines, requirement: 'REQUIRED' })
    expectRequirement(await getState(suRequest.graphql, appRequestId), 'REQUIRED')
    expect((await activityLog(suRequest.graphql, appRequestId, ['Marked'])).pop()?.description).toMatch(/^Correction required: /)
  })

  test('Reviewer - once corrections are released, "never received" is offered; it closes the release and stays a warning', async ({ suRequest, applicantRequest, suPage }) => {
    await expectAction(suRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
    const released = await getState(suRequest.graphql, appRequestId)
    expect(released.correctionsRequestedAt).not.toBeNull()
    expect(notifiedAt(released)).not.toBeNull()

    await suPage.goto(`/requests/${appRequestId}/approve/adopt_a_cat_program`)
    const notice = suPage.locator('.corrections-caused')
    const title = notice.locator('.corrections-caused-title')
    await title.getByRole('button', { name: 'Make correction required or not' }).click()
    await expect(notice.locator('.corrections-caused-notified')).toHaveText('Yes')
    await expect(title.locator('option')).toHaveText(['required', 'not required', 'never received'])
    await title.locator('select').selectOption('NEVER_RECEIVED')
    await expect(title.locator('select')).toHaveCount(0)
    await expect(title).toHaveText('Applicant correction never received')
    // the program is released, and the notice stays a warning because the correction never came
    await expect(notice).toHaveClass(/bx--inline-notification--warning/)
    await expect(suPage.locator('#complete-program-tasks')).not.toContainText('correction by the applicant')
    await expect(suPage.locator('.corrections-outstanding')).toHaveCount(0)

    const state = await getState(suRequest.graphql, appRequestId)
    expect(state.correctionsRequestedAt).toBeNull()
    expectRequirement(state, 'NEVER_RECEIVED')
    // it outlives the release that set it
    expect(notifiedAt(state)).not.toBeNull()
    for (const prompt of rows(await getState(applicantRequest.graphql, appRequestId), vaccines)) expect(prompt.invalidated).toEqual(false)
    expect((await activityLog(suRequest.graphql, appRequestId, ['Marked'])).pop()?.description).toMatch(/^Correction never received: /)
  })

  test('Reviewer - sending the answer back again starts over as required', async ({ suRequest }) => {
    await saveReview(suRequest.graphql, satisfactory)
    for (const prompt of rows(await getState(suRequest.graphql, appRequestId), vaccines)) {
      expect(prompt.invalidated).toEqual(false)
      expect(prompt.correctionRequirement).toEqual('REQUIRED')
    }
    await saveReview(suRequest.graphql, unsatisfactory)
    const state = await getState(suRequest.graphql, appRequestId)
    expectRequirement(state, 'REQUIRED')
    // a new invalidation is one the applicant has not been told about
    expect(notifiedAt(state)).toBeNull()
    await expectRefused(suRequest.graphql, 'setCorrectionRequirement', setRequiredMutation, { appRequestId, promptKey: vaccines, requirement: 'NEVER_RECEIVED' })
  })

  test('Reviewer - a return that shows the applicant the correction counts, and survives the reclaim that restores it', async ({ suRequest, applicantRequest }) => {
    await expectAction(suRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    for (const prompt of rows(await getState(applicantRequest.graphql, appRequestId), vaccines)) expect(prompt.invalidated).toEqual(true)
    // the applicant leaves it uncorrected, so the reclaim restores the returned version from its snapshot
    const response = await suRequest.graphql<any>('mutation ($appRequestId: ID!) { reclaimFromApplicant(appRequestId: $appRequestId) { success reclaimOutcome } }', { appRequestId })
    expect(response.errors, JSON.stringify(response.errors)).toBeUndefined()
    expect(response.reclaimFromApplicant.reclaimOutcome).toEqual('RESTORE_UNCHANGED')
    const reclaimed = await getState(suRequest.graphql, appRequestId)
    expectRequirement(reclaimed, 'REQUIRED')
    expect(notifiedAt(reclaimed)).not.toBeNull()
    await expectAction(suRequest.graphql, 'setCorrectionRequirement', setRequiredMutation, { appRequestId, promptKey: vaccines, requirement: 'NEVER_RECEIVED' })
    expectRequirement(await getState(suRequest.graphql, appRequestId), 'NEVER_RECEIVED')
  })
})
