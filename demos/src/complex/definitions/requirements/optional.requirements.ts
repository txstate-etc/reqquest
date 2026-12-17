import { type RequirementDefinition, RequirementStatus, RequirementType } from '@reqquest/api'
import { type MutationMessage, MutationMessageType } from '@txstate-mws/graphql-server'
import { BridgeOfDeathPromptData, ReviewMovieLoverAnswersPromptData } from '../models/optional.prompt.models.js'

export const movie_lover_qual_req: RequirementDefinition = {
  type: RequirementType.QUALIFICATION,
  key: 'movie_lover_qual_req',
  title: 'Optional movie lover info',
  navTitle: 'Movie lover',
  description: 'Provide answers to random movie lover questions',
  promptKeys: ['bridge_of_death_prompt'],
  resolve: (data, config) => {
    const bod = data.bridge_of_death_prompt as BridgeOfDeathPromptData
    if (bod) return { status: RequirementStatus.MET }
    return { status: RequirementStatus.PENDING }
  }
}

export const review_movie_lover_app_req: RequirementDefinition = {
  type: RequirementType.APPROVAL,
  key: 'review_movie_lover_app_req',
  title: 'Movie lovers review',
  navTitle: 'Movie lovers review',
  description: 'Provide answers to random movie lover questions',
  promptKeys: ['review_movie_lover_answers_prompt'],
  resolve: (data, config) => {
    const ml = data.review_movie_lover_answers_prompt as ReviewMovieLoverAnswersPromptData
    // a reviewer's warning: exercises what an applicant is shown of reviewer requirements while the review is still under way
    if (ml?.impressed === false) return { status: RequirementStatus.WARNING, reason: 'Reviewer was not impressed by the movie answers.' }
    if (ml) return { status: RequirementStatus.MET }
    return { status: RequirementStatus.PENDING }
  }
}

/**
 * An automated check with no question to answer, resolved the moment the request is submitted. It exists to show
 * that a PREAPPROVAL requirement is reviewer-side like APPROVAL: the applicant reads it as pending, with no reason,
 * until the result of the review is released.
 */
export const cat_records_check_preapproval_req: RequirementDefinition = {
  type: RequirementType.PREAPPROVAL,
  key: 'cat_records_check_preapproval_req',
  title: 'Automated shelter records check',
  navTitle: 'Records check',
  description: 'Shelter records are checked automatically for a prior adoption on file.',
  promptKeys: [],
  resolve: () => ({ status: RequirementStatus.MET, reason: 'No prior adoption found in shelter records.' })
}
