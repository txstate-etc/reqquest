import { enumIneligiblePhases, enumRequirementStatus, type ApplicationPhase, type IneligiblePhases, type UIRegistry } from '@reqquest/ui'

/**
 * True when this application is ineligible because of an applicant requirement (PREQUAL, QUALIFICATION
 * or POSTQUAL). This looks at the type of the failing requirement, not at when it failed - a reviewer
 * changing an applicant answer after submission also makes this true. For "was it ineligible before
 * submission" use the API's `hiddenIneligiblePreSubmit` instead.
 *
 * These are the applications that land in the "Ineligible benefits" panel on
 * the applicant screens, and the ones whose program `eligibilityDescription` should be shown.
 * Anywhere that cares about membership in that panel should go through this function so the
 * panel and the extra messaging can't drift out of sync.
 */
export function isIneligibleByApplicantRequirement (application: { ineligiblePhase?: IneligiblePhases | null }) {
  return application.ineligiblePhase === enumIneligiblePhases.PREQUAL || application.ineligiblePhase === enumIneligiblePhases.QUALIFICATION
}


const selfClosingCompletePhases = new Set<ApplicationPhase>(['REVIEW_COMPLETE', 'ACCEPTANCE', 'READY_TO_ACCEPT', 'COMPLETE'])

export function isProgramComplete (application: { phase: ApplicationPhase, completesAfterNonBlocking: boolean }) {
  return application.completesAfterNonBlocking
    ? application.phase === 'COMPLETE'
    : selfClosingCompletePhases.has(application.phase)
}

 // Return the appRequests with any application that is ineligible because of an applicant requirement stripped out of each one. See `isIneligibleByApplicantRequirement`.
export function excludeApplicantRequirementIneligibleApps<T extends { applications: { ineligiblePhase?: IneligiblePhases | null }[] }> (appRequests: T[]): T[] {
  return appRequests.map(ar => ({
    ...ar,
    applications: ar.applications.filter(app => !isIneligibleByApplicantRequirement(app))
  }))
}

export function isHiddenFromApplicant (application: { hiddenIneligiblePreSubmit?: boolean | null, requirements?: { status: string, prompts: { optOut?: boolean | null }[] }[] }) {
  if (!application.hiddenIneligiblePreSubmit) return false
  const optedOut = application.requirements?.some(r => r.status === enumRequirementStatus.DISQUALIFYING && r.prompts.some(p => p.optOut))
  return !optedOut
}

export const DEFAULT_APPLICANT_NO_PROGRAMS_MESSAGE = 'Based on your responses, you don\'t currently qualify for any available benefits. If you believe this is incorrect, review your answers.'

export function exportTitle (appRequest: { id: string, period?: { name: string } }, uiRegistry: UIRegistry, includeRequestNumber: boolean, applicantName?: string) {
  const requestNumber = includeRequestNumber ? String(appRequest.id).slice(0, 6).toUpperCase() : undefined
  const title = [appRequest.period?.name, uiRegistry.getWord('appRequest').toLowerCase(), requestNumber].filter(Boolean).join(' ')
  return applicantName ? `${applicantName}, ${title}` : title
}
