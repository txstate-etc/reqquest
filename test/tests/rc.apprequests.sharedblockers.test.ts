import { DateTime } from 'luxon'
import { expect, loginAs, test } from './fixtures.js'
import { answerAvailable, expectAction, getState, requestAction, requirement, updatePromptMutation, type Graphql } from './complex.flow.js'
import { savePrompt } from './corrections.flow.js'

/**
 * A program can wait on a question that is only asked on another program. Application Management & Support's
 * operations_career_rating_req reads `rate_future_career_prompt` through promptKeysNoDisplay, so nothing on its own
 * reviewer page can be answered to satisfy it: the question is shown under Operations & Infrastructure. The
 * "Complete program tasks" panel has to say so, name that program and link to the question.
 *
 * The requirement is off unless a period configures it on, which this spec's own period does.
 */
const waiting = 'application_management_support'
const asked = 'operations_infrastructure'
const dependency = 'operations_career_rating_req'
const sharedPrompt = 'rate_future_career_prompt'
const optOut = { optOut: true, optInUnderstand: false, optOutUnderstand: true }
const optOutPromptKeys = ['software_dev_opt_out_prompt', 'project_management_opt_out_prompt', 'help_desk_opt_out_prompt']
const applicantAnswers = new Map<string, Map<string, any>>([
  ['pre_qual_prompt', new Map([['pass', { gpa: 3.5, availability: true, acknowledgeExpectations: true }]])],
  ['pre_qual_user_info_prompt', new Map([['pass', { correct: true }]])],
  ['future_communication_opt_in_prompt', new Map([['pass', { optIn: true }]])],
  ['help_desk_weekend_availability_prompt', new Map([['pass', { weekendAvailable: true }]])],
  ['written_automation_prompt', new Map([['pass', { hasWrittenAutomation: true, writtenAutomation: 'A nightly backup script.' }]])],
  ['investigated_future_career_prompt', new Map([['pass', { interestInCareer: 'Keeping systems running.' }]])],
  ['technical_troubleshooting_prompt', new Map([['pass', { describeTechincalTroubleshooting: 'Bisected the failing deploy until one commit remained.', hadOutsideHelp: false }]])],
  ['support_communication_prompt', new Map([['pass', { describeSupportCommunication: 'Walked a user through a password reset by phone.' }]])],
  ['maintain_sys_documentation_prompt', new Map([['pass', { maintainSysDocumentation: false }]])],
  ['incident_response_prompt', new Map([['pass', { handledIncidents: false }]])],
  ['on_call_rotation_prompt', new Map([['pass', { joinRotation: false }]])],
  // no multipart parts are sent, so preProcessData stores the upload info as-is
  ['reccomendation_letter_prompt', new Map([['pass', { reccomendationLetter: { _type: 'UploadInfo', multipartIndex: 0, name: 'letter.pdf', mime: 'application/pdf', size: 1024 } }]])]
])

const timeZone = 'America/Chicago'
const openDate = '2025-07-01T00:00:00.000-05:00'
const closeDate = DateTime.now().plus({ days: 1 }).setZone(timeZone).set({ millisecond: 0 }).toISO()

/** a period with the cross-program dependency switched on */
async function createPeriod (graphql: Graphql) {
  const { createPeriod } = await graphql<{ createPeriod: { period: { id: string } } }>(`
    mutation CreatePeriod($name: String!, $code: String!, $openDate: DateTime!, $closeDate: DateTime!) {
      createPeriod(period: { name: $name, code: $code, openDate: $openDate, closeDate: $closeDate }, validateOnly: false) { period { id } }
    }
  `, { name: '2025 shared question blockers', code: 'SHARED_BLOCKERS', openDate, closeDate })
  const periodId = String(createPeriod.period.id)
  const { updateConfiguration } = await graphql<{ updateConfiguration: { success: boolean, messages: { message: string }[] } }>(`
    mutation ($periodId: ID!, $data: JsonData!, $key: String!) {
      updateConfiguration(periodId: $periodId, data: $data, key: $key, validateOnly: false) { success messages { message } }
    }
  `, { periodId, key: dependency, data: { waitForOperationsRating: true } })
  expect(updateConfiguration.success, updateConfiguration.messages.map(m => m.message).join('; ')).toEqual(true)
  await graphql('mutation ($periodId: ID!) { markPeriodReviewed(periodId: $periodId) { period { id } } }', { periodId })
  return periodId
}

test.describe.serial('A program waiting on a question asked on another program says so', { tag: '@rc' }, () => {
  let appRequestId = 0

  test('Applicant - apply to both programs, opt out of the rest and submit', async ({ adminRequest, applicantRequest }) => {
    const periodId = await createPeriod(adminRequest.graphql)
    const { createAppRequest } = await applicantRequest.graphql<{ createAppRequest: { appRequest: { id: number } | null, messages: { message: string }[] } }>(`
      mutation ($login: String!, $periodId: ID!) {
        createAppRequest(login: $login, periodId: $periodId, validateOnly: false) { appRequest { id } messages { message } }
      }
    `, { login: 'applicant', periodId })
    expect(createAppRequest.appRequest, createAppRequest.messages.map(m => m.message).join('; ')).not.toBeNull()
    appRequestId = createAppRequest.appRequest!.id
    await answerAvailable(applicantRequest.graphql, appRequestId, applicantAnswers)
    const state = await getState(applicantRequest.graphql, appRequestId)
    for (const key of optOutPromptKeys) {
      const prompt = state.applications.flatMap(a => a.requirements.flatMap(r => r.prompts)).find(p => p.key === key)!
      await expectAction(applicantRequest.graphql, 'updatePrompt', updatePromptMutation, { promptId: prompt.id, data: optOut })
    }
    await expectAction(applicantRequest.graphql, 'submitAppRequest', requestAction('submitAppRequest'), { appRequestId })
  })

  test('Reviewer - the waiting program is pending on a question it does not show', async ({ reviewerRequest }) => {
    const state = await getState(reviewerRequest.graphql, appRequestId)
    const waitingOn = requirement(state, waiting, dependency)
    expect(waitingOn.status).toEqual('PENDING')
    // read without being shown, so it is never reachable under this requirement
    expect(waitingOn.prompts.map(p => [p.key, p.visibility])).toEqual([[sharedPrompt, 'UNREACHABLE']])
  })

  test('Reviewer - the panel names the other program and links to the question there', async ({ reviewerPage }) => {
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${waiting}`)
    const blockers = reviewerPage.locator('.completion-status.notready .completion-blockers')
    await expect(blockers).toHaveCount(1)
    await expect(blockers).toContainText('Program “Operations & Infrastructure” has 1 shared question:')
    await expect(blockers).toContainText('must be answered to complete this program.')
    // a program the reviewer can open is named, so the "no access" note is not shown
    await expect(blockers.locator('.completion-blocker-note')).toHaveCount(0)
    await blockers.getByRole('link', { name: 'Rate future career' }).click()
    await expect(reviewerPage).toHaveURL(new RegExp(`/requests/${appRequestId}/approve/${asked}#dt-title-`))
    await expect(reviewerPage.locator(`[id="${new URL(reviewerPage.url()).hash.slice(1)}"]`)).toBeInViewport()
    // the program that asks the question shows it, so it has nothing to list
    await expect(reviewerPage.locator('.completion-blockers')).toHaveCount(0)
  })

  test('Restricted reviewer - a question on a program they cannot open is listed unnamed, unlinked and explained', async ({ adminRequest, browser }) => {
    // a role that reviews requests but may only open the waiting program: the program that asks the question is then
    // absent from what the page loads, exactly as a program that is not on the request would be
    const { roleCreate } = await adminRequest.graphql<{ roleCreate: { success: boolean, accessRole: { id: string } } }>(`
      mutation { roleCreate(role: { name: "Shared blockers single program", groups: ["testers"] }) { success accessRole { id } } }
    `)
    expect(roleCreate.success).toEqual(true)
    const roleId = roleCreate.accessRole.id
    const grants = [
      { controlGroup: 'AppRequest', controls: ['review'], allow: true },
      { controlGroup: 'PromptAnswer', controls: ['view'], allow: true },
      { controlGroup: 'ApplicationRequirement', controls: ['view'], allow: true },
      { controlGroup: 'Application', controls: ['view'], allow: true, tags: [{ category: 'program', tag: waiting }] }
    ]
    for (const grant of grants) {
      const { roleAddGrant } = await adminRequest.graphql<{ roleAddGrant: { success: boolean } }>(`
        mutation AddGrant($roleId: ID!, $grant: AccessRoleGrantCreate!) { roleAddGrant(roleId: $roleId, grant: $grant) { success } }
      `, { roleId, grant })
      expect(roleAddGrant.success).toEqual(true)
    }
    const context = await browser.newContext()
    try {
      const page = await context.newPage()
      await loginAs(page, 'tester')
      const token = (await page.evaluate(() => sessionStorage.getItem('token')))!
      const response = await context.request.post('http://api/graphql', {
        data: { query: 'query ($ids: [ID!]) { appRequests(filter: { ids: $ids }) { applications { programKey } } }', variables: { ids: [appRequestId] } },
        headers: { Authorization: `Bearer ${token}` }
      })
      const programKeys: string[] = (await response.json()).data.appRequests[0].applications.map((a: { programKey: string }) => a.programKey)
      expect(programKeys).toContain(waiting)
      expect(programKeys).not.toContain(asked)

      await page.goto(`/requests/${appRequestId}/approve/${waiting}`)
      const blockers = page.locator('.completion-status.notready .completion-blockers')
      await expect(blockers).toHaveCount(1)
      await expect(blockers).toContainText('Another shared question:')
      await expect(blockers).toContainText('“Rate future career”')
      await expect(blockers).toContainText('must be answered to complete this program.')
      // no program to name and nowhere to send them
      await expect(blockers).not.toContainText('Operations & Infrastructure')
      await expect(blockers.getByRole('link')).toHaveCount(0)
      await expect(blockers.locator('.completion-blocker-note')).toHaveText('This question is answered on a program you don\'t have access to, or one that isn\'t part of this request. Another reviewer or an administrator will need to answer it.')
    } finally {
      await context.close()
      await adminRequest.graphql('mutation ($roleId: ID!) { roleDelete(roleId: $roleId) { messages { message } } }', { roleId })
    }
  })

  test('Reviewer - answering it on the other program clears the list', async ({ reviewerRequest, reviewerPage }) => {
    await savePrompt(reviewerRequest.graphql, appRequestId, sharedPrompt, { scoreInterestInCareer: 'Good' })
    const state = await getState(reviewerRequest.graphql, appRequestId)
    expect(requirement(state, waiting, dependency).status).toEqual('MET')
    await reviewerPage.goto(`/requests/${appRequestId}/approve/${waiting}`)
    // its own reviewer questions are still unanswered, so it is still not ready - but no longer for a hidden reason
    await expect(reviewerPage.locator('.completion-status.notready')).toBeVisible()
    await expect(reviewerPage.locator('.completion-blockers')).toHaveCount(0)
  })
})
