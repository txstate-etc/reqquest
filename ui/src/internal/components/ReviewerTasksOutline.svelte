<script lang="ts">
  /**
   * The reviewer screen's "Tasks outline": the displayed program's sections with how many of their required
   * questions are answered, and the "Complete program tasks" status without its button. Everything is handed
   * in by ReviewerQuestions, which computes it for the panels, so the outline cannot disagree with them.
   */
  import { ProgressOutline, type ProgressOutlineSection } from '@txstate-mws/carbon-svelte'
  import { programCompletionText, type ProgramCompletionState } from '../appreq-utils.js'

  export let sections: { key: string, title: string }[]
  /** answered/required reviewer questions per section key; a total of 0 reads "no required questions" */
  export let tallies: Record<string, { answered: number, total: number } | undefined>
  export let programTitle: string
  export let state: ProgramCompletionState
  /** how many required answers are still outstanding, shown while the program is not ready */
  export let requiredCount = 0
  /** questions that hold this program back but are answered on another program */
  export let blockers: { programTitle?: string, questions: { title: string, href?: string }[] }[] = []
  /** the sentence saying answers the applicant has to correct hold this program */
  export let correctionsText = ''
  export let maxHeight: string | undefined = undefined

  const completionHref = '#complete-program-tasks'
  const guidanceKinds = { notready: 'error', ready: 'info', complete: 'success' } as const

  let rows: ProgressOutlineSection[]
  $: rows = sections.map(section => ({
    href: `#review-section-${section.key}`,
    label: section.title,
    requiredComplete: tallies[section.key]?.answered ?? 0,
    requiredTotal: tallies[section.key]?.total ?? 0
  }))
  $: sharedCount = state === 'notready' ? blockers.reduce((sum, group) => sum + group.questions.length, 0) : 0
  $: shownCorrections = state === 'notready' ? correctionsText : ''
  $: ({ heading, detail } = programCompletionText(programTitle, state, requiredCount, sharedCount > 0 || !!shownCorrections))
</script>

<ProgressOutline
  title="Tasks outline"
  sections={rows}
  noun="question"
  nounPlural="questions"
  completeText="answered"
  guidanceKind={guidanceKinds[state]}
  guidanceTitle={heading}
  guidanceHref={completionHref}
  hasGuidance
  {...(maxHeight ? { maxHeight } : {})}
>
  <svelte:fragment slot="guidance">
    {detail}
    {shownCorrections}
    {#if sharedCount}
      Waiting on {sharedCount} shared {sharedCount === 1 ? 'question' : 'questions'} answered on another program.
    {/if}
  </svelte:fragment>
</ProgressOutline>
