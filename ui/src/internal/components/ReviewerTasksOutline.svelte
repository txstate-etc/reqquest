<script lang="ts">
  /**
   * The reviewer screen's "Tasks outline": the displayed program's sections with the same answered tallies
   * as the panel headers, and the "Complete program tasks" status without its button. Everything is handed
   * in by ReviewerQuestions, which computes it for the panels, so the outline cannot disagree with them.
   */
  import { ProgressOutline, type ProgressOutlineSection } from '@txstate-mws/carbon-svelte'
  import { programCompletionText, type ProgramCompletionState } from '../appreq-utils.js'

  export let sections: { key: string, title: string }[]
  /** answered/total reviewer questions per section key */
  export let tallies: Record<string, { answered: number, total: number } | undefined>
  export let programTitle: string
  export let state: ProgramCompletionState
  /** how many required answers are still outstanding, shown while the program is not ready */
  export let requiredCount = 0
  /** questions that hold this program back but are answered on another program */
  export let blockers: { programTitle?: string, questions: { title: string, href?: string }[] }[] = []
  export let maxHeight: string | undefined = undefined

  const completionHref = '#complete-program-tasks'
  const guidanceKinds = { notready: 'error', ready: 'info', complete: 'success' } as const

  let rows: ProgressOutlineSection[]
  $: rows = [
    ...sections.map(section => ({
      href: `#review-section-${section.key}`,
      label: section.title,
      requiredComplete: tallies[section.key]?.answered ?? 0,
      requiredTotal: tallies[section.key]?.total ?? 0
    })),
    // counted as one task of its own: with nothing to count the row would show as already done
    { href: completionHref, label: 'Complete program tasks', requiredComplete: state === 'complete' ? 1 : 0, requiredTotal: 1 }
  ]
  $: sharedCount = state === 'notready' ? blockers.reduce((sum, group) => sum + group.questions.length, 0) : 0
  $: ({ heading, detail } = programCompletionText(programTitle, state, requiredCount, sharedCount > 0))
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
    {#if sharedCount}
      Waiting on {sharedCount} shared {sharedCount === 1 ? 'question' : 'questions'} answered on another program.
    {/if}
  </svelte:fragment>
</ProgressOutline>
