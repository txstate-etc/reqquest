import type { ProgramDefinition } from '@reqquest/api'

const adopt_a_dog_program: ProgramDefinition = {
  title: 'Adopt a Dog',
  requirementKeys: [
    'state_residence_prequal_req',
    'movie_lover_qual_req',
    'petowner_prequal_req',
    'previous_dogowner_qual_req',
    'current_dogowner_qual_req',
    'yard_qual_req',
    'owner_dog_allergy_qual_req',
    'dog_exercise_qual_req',
    'previous_dog_surrender_qual_req',
    'terms_and_conditions_post_qual_req',
    'review_applicant_state_residence_app_req',
    'review_applicant_dog_info_app_req',
    'review_movie_lover_app_req',
    'accept_adopt_dog_req'
  ],
  workflowStages: [{
    key: 'approve_reviewer_exercise_exemption_adopt_a_dog_workflow',
    nonBlocking: false,
    title: 'Approve reviewer exercise exemption',
    requirementKeys: ['approve_reviewer_exercise_exemption_workflow_req']
  }]
}

const adopt_a_cat_program: ProgramDefinition = {
  title: 'Adopt a Cat',
  requirementKeys: [
    'state_residence_prequal_req',
    'movie_lover_qual_req',
    'petowner_prequal_req',
    'previous_catowner_qual_req',
    'current_catowner_qual_req',
    'living_space_qual_req',
    'owner_cat_allergy_qual_req',
    'owner_cat_microchip_service_qual_req',
    'terms_and_conditions_post_qual_req',
    'cat_records_check_preapproval_req',
    'review_applicant_state_residence_app_req',
    'review_applicant_cat_info_app_req',
    'review_movie_lover_app_req',
    'accept_adopt_cat_req'
  ],
  workflowStages: [{
    key: 'confirm_cat_microchip_service_workflow',
    nonBlocking: true,
    title: 'Confirm cat microchip service',
    requirementKeys: ['confirm_cat_microchip_service_workflow_req']
  }]
}

const foster_a_pet_program: ProgramDefinition = {
  title: 'Foster a Pet',
  requirementKeys: [
    'state_residence_prequal_req',
    'movie_lover_qual_req',
    'petowner_prequal_req',
    'previous_dogowner_qual_req',
    'previous_catowner_qual_req',
    'yard_qual_req',
    'living_space_qual_req',
    'children_qual_req',
    'owner_cat_allergy_qual_req',
    'owner_cat_microchip_service_qual_req',
    'owner_dog_allergy_qual_req',
    'dog_exercise_qual_req',
    'previous_dog_surrender_foster_qual_req',
    'terms_and_conditions_post_qual_req',
    'review_applicant_state_residence_app_req',
    'review_applicant_dog_info_app_req',
    'review_applicant_cat_info_app_req',
    'review_applicant_foster_a_pet_info_app_req',
    'review_movie_lover_app_req',
    'accept_fost_pet_req'
  ],
  workflowStages: [{
    key: 'approve_reviewer_exercise_exemption_foster_a_pet_workflow',
    nonBlocking: false,
    title: 'Approve reviewer exercise exemption',
    requirementKeys: ['approve_reviewer_exercise_exemption_workflow_req']
  }]
}

/**
 * Declared order is preserved and is meaningful. Do not convert this to `import * as` - a module
 * namespace iterates alphabetically rather than in declared order, and RQServer.start rejects one.
 */
export const complexPrograms = {
  adopt_a_dog_program,
  adopt_a_cat_program,
  foster_a_pet_program
}
