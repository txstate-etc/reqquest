import { DateTime } from 'luxon'
import { expect, test } from './fixtures.js'
import { answerAvailable, expectAction, expectRefused, requestAction, updatePromptMutation, type Graphql } from './complex.flow.js'
import { activityLog } from './corrections.flow.js'
import { promptMapApplicantQualified } from './default.promptdata.js'

/**
 * A reviewer who sent an applicant answer back for correction can decide the correction is not required after all
 * (`setCorrectionRequired`), for when the applicant never makes it. The answer stays invalidated, so the correction
 * remains on record, but it stops holding its program, is no longer put to the applicant, and the decision survives
 * a return to the applicant and a reclaim. Raising or clearing the invalidation again resets it to required.
 */
const vaccines = 'other_cats_vaccines_prompt'
const review = 'vaccine_review_prompt'
const unsatisfactory = { distemper: { satisfactory: false }, rabies: { satisfactory: true }, felineLeukemia: { satisfactory: true }, felineHIV: { satisfactory: true } }
const satisfactory = { distemper: { satisfactory: true }, rabies: { satisfactory: true }, felineLeukemia: { satisfactory: true }, felineHIV: { satisfactory: true } }

const setRequiredMutation = `
  mutation ($appRequestId: ID!, $promptKey: String!, $required: Boolean!) {
    setCorrectionRequired(appRequestId: $appRequestId, promptKey: $promptKey, required: $required) { success messages { message } }
  }
`

type Prompt = { id: number, key: string, invalidated: boolean, awaitingCorrection: boolean, correctionRequired: boolean, correctionsCaused: { promptKey: string, required: boolean }[] }
type State = {
  phase: string
  correctionsRequestedAt: string | null
  awaitingCorrection: boolean
  correctionsOutstanding: { promptKey: string }[]
  actions: { setCorrectionRequired: boolean, requestCorrections: boolean }
  applications: { programKey: string, awaitingCorrection: boolean }[]
  prompts: Prompt[]
}
async function getState (graphql: Graphql, appRequestId: number): Promise<State> {
  const response = await graphql<{ appRequests?: any[], errors?: { message: string }[] }>(`
    query ($ids: [ID!]) {
      appRequests(filter: { ids: $ids }) {
        phase correctionsRequestedAt awaitingCorrection
        correctionsOutstanding { promptKey }
        actions { setCorrectionRequired requestCorrections }
        applications { programKey awaitingCorrection requirements { prompts { id key invalidated awaitingCorrection correctionRequired correctionsCaused { promptKey required } } } }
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
function expectHeld (state: State, held: boolean) {
  for (const prompt of rows(state, vaccines)) {
    // the record of the correction never goes away with the decision
    expect(prompt.invalidated).toEqual(true)
    expect(prompt.correctionRequired).toEqual(held)
    expect(prompt.awaitingCorrection).toEqual(held)
  }
  expect(state.awaitingCorrection).toEqual(held)
  expect(state.applications.some(a => a.awaitingCorrection)).toEqual(held)
  expect(state.correctionsOutstanding.map(c => c.promptKey)).toEqual(held ? [vaccines] : [])
  expect(rows(state, review)[0].correctionsCaused).toEqual([{ promptKey: vaccines, required: held }])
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
    expectHeld(state, true)
    expect(state.actions.setCorrectionRequired).toEqual(true)
  })

  test('Applicant - may not decide it themselves', async ({ applicantRequest }) => {
    expect((await getState(applicantRequest.graphql, appRequestId)).actions.setCorrectionRequired).toEqual(false)
    await expectRefused(applicantRequest.graphql, 'setCorrectionRequired', setRequiredMutation, { appRequestId, promptKey: vaccines, required: false })
  })

  test('Reviewer - an answer that is not awaiting correction cannot be switched', async ({ suRequest }) => {
    await expectRefused(suRequest.graphql, 'setCorrectionRequired', setRequiredMutation, { appRequestId, promptKey: 'other_cats_prompt', required: false })
  })

  test('Reviewer - "Not required" in the notice under their answer releases the program', async ({ suRequest, suPage }) => {
    await suPage.goto(`/requests/${appRequestId}/approve/adopt_a_cat_program`)
    const notice = suPage.locator('.corrections-caused')
    const completion = suPage.locator('#complete-program-tasks')
    // one question, so the word "required" in the title is the switch: underlined text until clicked, then a dropdown
    const title = notice.locator('.corrections-caused-title')
    const toggle = title.getByRole('button', { name: 'Make correction required or not' })
    await expect(title).toHaveText('Correction required from the applicant')
    await expect(toggle).toHaveAttribute('title', 'Make correction required or not')
    await expect(title.locator('select')).toHaveCount(0)
    await expect(completion).toContainText('1 answer needs correction by the applicant')
    await expect(notice).toHaveClass(/bx--inline-notification--warning/)

    // leaving the dropdown without choosing puts the text back unchanged
    await toggle.click()
    await expect(title.locator('select')).toBeFocused()
    await title.locator('select').press('Escape')
    await expect(title.locator('select')).toHaveCount(0)
    await expect(toggle).toHaveText('required')

    await toggle.click()
    await title.locator('select').selectOption('waived')
    await expect(notice).toHaveClass(/bx--inline-notification--info/)
    await expect(notice).not.toContainText('Not told yet')
    await expect(title.locator('select')).toHaveCount(0)
    await expect(title).toHaveText('Correction not required from the applicant')
    await expect(completion).not.toContainText('correction by the applicant')
    await expect(suPage.locator('.corrections-outstanding')).toHaveCount(0)

    expectHeld(await getState(suRequest.graphql, appRequestId), false)
    const log = await activityLog(suRequest.graphql, appRequestId, ['Waived'])
    expect(log).toHaveLength(1)
    expect(log[0].description).toContain('Correction: ')
  })

  test('Applicant - is not told about a correction that is not required, in review or once returned', async ({ suRequest, applicantRequest }) => {
    for (const prompt of rows(await getState(applicantRequest.graphql, appRequestId), vaccines)) {
      expect(prompt.invalidated).toEqual(false)
      expect(prompt.correctionRequired).toEqual(true)
    }
    await expectAction(suRequest.graphql, 'returnToApplicant', requestAction('returnToApplicant'), { appRequestId })
    const returned = await getState(applicantRequest.graphql, appRequestId)
    expect(returned.phase).toEqual('STARTED')
    for (const prompt of rows(returned, vaccines)) expect(prompt.invalidated).toEqual(false)
    // only while the request is in review
    const reviewerView = await getState(suRequest.graphql, appRequestId)
    expect(reviewerView.actions.setCorrectionRequired).toEqual(false)
    await expectRefused(suRequest.graphql, 'setCorrectionRequired', setRequiredMutation, { appRequestId, promptKey: vaccines, required: true })
  })

  test('Reviewer - the decision survives the return and a reclaim', async ({ suRequest }) => {
    const response = await suRequest.graphql<any>('mutation ($appRequestId: ID!) { reclaimFromApplicant(appRequestId: $appRequestId) { success messages { message } } }', { appRequestId })
    expect(response.errors, JSON.stringify(response.errors)).toBeUndefined()
    expect(response.reclaimFromApplicant.success).toEqual(true)
    const state = await getState(suRequest.graphql, appRequestId)
    expect(state.phase).toEqual('SUBMITTED')
    expectHeld(state, false)
  })

  test('Reviewer - switching back to "Required" holds the program again', async ({ suRequest }) => {
    await expectAction(suRequest.graphql, 'setCorrectionRequired', setRequiredMutation, { appRequestId, promptKey: vaccines, required: true })
    expectHeld(await getState(suRequest.graphql, appRequestId), true)
  })

  test('Reviewer - not requiring the last released correction closes the release', async ({ suRequest }) => {
    await expectAction(suRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
    expect((await getState(suRequest.graphql, appRequestId)).correctionsRequestedAt).not.toBeNull()
    await expectAction(suRequest.graphql, 'setCorrectionRequired', setRequiredMutation, { appRequestId, promptKey: vaccines, required: false })
    const state = await getState(suRequest.graphql, appRequestId)
    expect(state.correctionsRequestedAt).toBeNull()
    expectHeld(state, false)
  })

  test('Reviewer - sending the answer back again starts over as required', async ({ suRequest }) => {
    await saveReview(suRequest.graphql, satisfactory)
    for (const prompt of rows(await getState(suRequest.graphql, appRequestId), vaccines)) {
      expect(prompt.invalidated).toEqual(false)
      expect(prompt.correctionRequired).toEqual(true)
    }
    await saveReview(suRequest.graphql, unsatisfactory)
    expectHeld(await getState(suRequest.graphql, appRequestId), true)
  })
})
