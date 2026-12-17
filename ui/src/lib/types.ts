import type { ApplicationRescindedStatus, ApplicationStatus, AppRequestPhase, AppRequestStatus, IneligiblePhases, RequirementType } from './typed-client/index.js'

export type CompletionStatus = 'ELIGIBLE' | 'INELIGIBLE' | 'PENDING'

export interface AnsweredPrompt {
  id: string
  key: string
  title: string
  navTitle: string
  answered: boolean
  invalidated: boolean | null
  invalidatedReason: string | null
  moot: boolean | null
  visibility: string
  optOut?: boolean | null
  prestageData: Record<string, any>
  configurationData: Record<string, any>
  gatheredConfigData: Record<string, any>
  statusReasons: StatusReason[]
}

export interface StatusReason {
  status: string
  statusReason: string | null
  programName: string
  // true when the requirement's `blame` explicitly named this prompt
  blamed: boolean
  fieldReasons?: StatusFieldReason[]
}

export interface StatusFieldReason {
  fields: string[]
  message?: string | null
  status?: string | null
}

export interface PromptSection {
  title: string
  prompts: AnsweredPrompt[]
  subsections?: PromptSection[]
  applicationStatus?: ApplicationStatus
  applicationRescindedStatus?: ApplicationRescindedStatus | null
}

// what the ApplicationDetailsView needs
export interface AppRequestForDetails {
  id: string
  status: AppRequestStatus
  phase: AppRequestPhase
  period?: { name: string }
  createdAt?: string
  updatedAt?: string
  closedAt?: string | null
  actions?: any
  dataVersion?: number
  data?: any
}

export interface ApplicationForDetails {
  id: string
  title: string
  applicantDescription?: string | null
  eligibilityDescription?: string | null
  ineligiblePhase: IneligiblePhases | null
  hiddenIneligiblePreSubmit?: boolean | null
  status: ApplicationStatus
  rescindedStatus?: ApplicationRescindedStatus | null
  statusReason?: string | null
  completionStatus: CompletionStatus
  hasWarning: boolean  
  warningReasons: string[]
  ineligibleReasons: string[]
  metReasons: string[]
  requirements: {
    id: string
    type: RequirementType
    status: string
    statusReason: string | null
    prompts: AnsweredPrompt[]
  }[]
}

export const phaseChangeMutations = ['submitAppRequest', 'returnToApplicant', 'completeReview', 'returnToReview', 'acceptOffer', 'returnToOffer', 'completeRequest', 'returnToNonBlocking', 'requestCorrections'] as const
export type PhaseChangeMutations = typeof phaseChangeMutations[number]

export type OptOutApplication = ApplicationForDetails & { prompt: AnsweredPrompt }

export enum PromptIndicators {
  AUTOMATION = 1,
  PENDING = 2,
  WARNING = 3,
  DISQUALIFYING = 4
}

/** @deprecated Use `phaseChangeSuccessMessage`, which follows the project's `appRequest` terminology. */
export const translateMutations = {
  submitAppRequest: 'submitted request for review.',
  returnToApplicant: 'returned request to applicant',
  completeReview: 'completed request review',
  returnToReview: 'returned request to review',
  acceptOffer: 'accepted offer',
  returnToOffer: 'returned request to applicant to accept offer',
  completeRequest: 'marked request as complete',
  returnToNonBlocking: 'returned request to non-blocking workflow tasks',
  requestCorrections: 'requested corrections from applicant'
}

/** `reopenedPrograms` is only read by `returnToNonBlocking`: the programs whose tasks the action reopened. */
export function phaseChangeSuccessMessage (action: PhaseChangeMutations, appRequestWord: string, reopenedPrograms: string[] = []) {
  const reopened = reopenedPrograms.length > 1
    ? `${reopenedPrograms.slice(0, -1).join(', ')} and ${reopenedPrograms[reopenedPrograms.length - 1]}`
    : reopenedPrograms[0]
  const messages: Record<PhaseChangeMutations, string> = {
    submitAppRequest: `${appRequestWord} submitted on behalf of applicant.`,
    returnToApplicant: `${appRequestWord} returned to applicant.`,
    completeReview: `${appRequestWord} review completed.`,
    returnToReview: `${appRequestWord} review reopened.`,
    acceptOffer: 'Offer accepted.',
    returnToOffer: `${appRequestWord} offer reopened.`,
    completeRequest: `${appRequestWord} review finalized.`,
    returnToNonBlocking: `Program tasks reopened${reopened ? ` for ${reopened}` : ''}. Complete ${reopenedPrograms.length === 1 ? 'the program' : 'each program'} again, then finalize the ${appRequestWord.toLowerCase()} review.`,
    requestCorrections: 'Corrections requested from applicant.'
  }
  return messages[action]
}