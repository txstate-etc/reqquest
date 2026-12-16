import type { Page } from '@playwright/test'
import { expect, test } from './fixtures.js'
import { expectAction, requestAction, seededPeriodId, submitQualifiedRequest, type Graphql } from './complex.flow.js'
import { correctionsState, row, savePrompt } from './corrections.flow.js'

/**
 * A reviewer answer that sends an applicant answer back for correction usually disqualifies the program too: status
 * is computed from the answers on file. The outstanding correction holds the application in REVIEW_IN_PROGRESS, a
 * phase whose results applicants can otherwise see, so without care the applicant is shown Ineligible with the
 * reviewer's own wording before anyone has asked them for the correction. While the application is held, the
 * applicant must read Pending with no reviewer reason; reviewers still see everything.
 */
const program = 'adopt_a_cat_program'
const programTitle = 'Adopt a Cat'
const catReq = 'review_applicant_cat_info_app_req'
const catReview = 'review_applicant_cat_info_prompt'
const residenceReview = 'review_applicant_state_residence_info_prompt'
const previousCatOwner = 'previous_catowner_prompt'
const reviewerReason = 'Applicant must give an acceptable account of the cats they have owned to be eligible.'
const catReviewAcceptable = { previousCatAcceptable: true, currentCatAcceptable: true, livingSpaceAcceptable: true, allergyAcceptable: true, microchipAgree: true }

interface Visible { status: string, statusReason: string | null, ineligiblePhase: string | null, awaitingCorrection: boolean, requirement: { status: string, statusReason: string | null, blame: string[] | null } }
async function catApplication (graphql: Graphql, appRequestId: number): Promise<Visible> {
  const response = await graphql<{ appRequests: { applications: { programKey: string, status: string, statusReason: string | null, ineligiblePhase: string | null, awaitingCorrection: boolean, requirements: { key: string, status: string, statusReason: string | null, blame: string[] | null }[] }[] }[] }>(`
    query ($ids: [ID!]) {
      appRequests(filter: { ids: $ids }) {
        applications { programKey status statusReason ineligiblePhase awaitingCorrection requirements { key status statusReason blame } }
      }
    }
  `, { ids: [appRequestId] })
  const app = response.appRequests[0].applications.find(a => a.programKey === program)!
  return { ...app, requirement: app.requirements.find(r => r.key === catReq)! }
}

async function expectWithheld (graphql: Graphql, appRequestId: number) {
  const mine = await catApplication(graphql, appRequestId)
  expect(mine.status).toEqual('PENDING')
  expect(mine.statusReason).toBeNull()
  expect(mine.ineligiblePhase).toBeNull()
  expect(mine.requirement.status).toEqual('PENDING')
  expect(mine.requirement.statusReason).toBeNull()
  expect(mine.requirement.blame).toBeNull()
}

/**
 * The dashboard's side panel lists a program only when its ineligiblePhase is null or an applicant phase, so a
 * held program that still reported APPROVAL was dropped from the list altogether.
 */
async function expectListedAsPending (page: Page) {
  await page.getByRole('menuitem', { name: 'Show Actions' }).first().click()
  await page.locator('.bx--overflow-menu-options__btn', { hasText: /^\s*View / }).click()
  const programs = page.locator('.application-details .status-content')
  const catRow = programs.locator('.program.column', { hasText: programTitle })
  await expect(catRow).toBeVisible()
  await expect(programs.getByText('Ineligible benefits')).toHaveCount(0)
  await expect(programs.locator('.status-icon-ineligible')).toHaveCount(0)
}

test.describe.serial('A program held for its own correction is not shown to the applicant as ineligible', { tag: '@complex' }, () => {
  // the seeded period allows one request per applicant and the other complex specs use applicant through applicant9 in it
  test.use({ login: 'applicant10' })
  let appRequestId = 0

  test('Applicant - qualify for every program and submit', async ({ adminRequest, request }) => {
    appRequestId = await submitQualifiedRequest(request.graphql, 'applicant10', await seededPeriodId(adminRequest.graphql))
  })

  test('Reviewer - rejecting the previous-cat answer disqualifies the program and holds it for correction', async ({ suRequest }) => {
    await savePrompt(suRequest.graphql, appRequestId, residenceReview, { residencyInfoAcceptable: true })
    await savePrompt(suRequest.graphql, appRequestId, catReview, { ...catReviewAcceptable, previousCatAcceptable: false })
    const theirs = await catApplication(suRequest.graphql, appRequestId)
    expect(theirs.awaitingCorrection).toEqual(true)
    expect(theirs.status).toEqual('INELIGIBLE')
    expect(theirs.statusReason).toEqual(reviewerReason)
    expect(theirs.ineligiblePhase).toEqual('APPROVAL')
    expect(theirs.requirement.status).toEqual('DISQUALIFYING')
    expect(theirs.requirement.statusReason).toEqual(reviewerReason)
  })

  test('Applicant - before anything is released, reads Pending with no reviewer reason', async ({ request, loginPage }) => {
    await expectWithheld(request.graphql, appRequestId)
    await loginPage.goto('/dashboards/applicant')
    await loginPage.getByText('Potential benefits').first().waitFor()
    await expect(loginPage.getByText(reviewerReason)).toHaveCount(0)
    await expectListedAsPending(loginPage)
  })

  test('Applicant - under released corrections, sees the correction and still no reviewer reason', async ({ suRequest, request, loginPage }) => {
    await expectAction(suRequest.graphql, 'requestCorrections', requestAction('requestCorrections'), { appRequestId })
    await expectWithheld(request.graphql, appRequestId)
    expect(row(await correctionsState(request.graphql, appRequestId), previousCatOwner).invalidated).toEqual(true)
    await loginPage.goto('/dashboards/applicant')
    await expect(loginPage.getByText('Needs corrections').first()).toBeVisible()
    await expect(loginPage.getByText(reviewerReason)).toHaveCount(0)
    await expectListedAsPending(loginPage)
  })

  test('Reviewer - still sees the disqualification throughout', async ({ suRequest }) => {
    const theirs = await catApplication(suRequest.graphql, appRequestId)
    expect(theirs.status).toEqual('INELIGIBLE')
    expect(theirs.ineligiblePhase).toEqual('APPROVAL')
    expect(theirs.requirement.statusReason).toEqual(reviewerReason)
  })
})
