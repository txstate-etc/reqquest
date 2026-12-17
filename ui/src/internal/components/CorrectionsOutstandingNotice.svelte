<script lang="ts">
  /**
   * Tells a reviewer where targeted corrections stand on a request that is still in review: what is
   * waiting on the applicant once corrections are released, or that corrections exist and have not
   * been sent yet. It lists every program's prompts because the reviewer screen loads one program
   * at a time and an unanswered follow-up in another program still holds the request.
   */
  import { InlineNotification } from 'carbon-components-svelte'
  import type { BasicRequestData } from '../api.js'
  import { longNumericTime } from '../util.js'

  export let basicRequestData: NonNullable<BasicRequestData>

  // NOT_CORRECTED has no label: a listed question is by definition still outstanding, since a corrected one drops off the list
  const stateLabels: Record<string, string | undefined> = {
    UNANSWERED: 'follow-up question not answered yet',
    NEEDS_CONFIRMATION: 'earlier answer not confirmed yet',
    NEEDS_RETURN: 'needs the request returned to the applicant'
  }

  $: outstanding = basicRequestData.correctionsOutstanding
  $: released = basicRequestData.correctionsRequestedAt != null
  $: lastSave = basicRequestData.correctionsLastApplicantSaveAt
  $: needsReturn = outstanding.filter(item => item.state === 'NEEDS_RETURN')
  $: unsent = !released && outstanding.length > 0 && basicRequestData.applicableActions.requestCorrections
</script>

{#snippet detail(items: typeof outstanding, showState: boolean)}
  <!-- the same label/value grid as the notice under a reviewer answer in ReviewerQuestions.svelte -->
  <div class="corrections-outstanding-detail">
    <span class="corrections-outstanding-label">{items.length > 1 ? 'Questions' : 'Question'} requiring attention: </span>
    <div class="corrections-outstanding-item">{items.map(item => showState && stateLabels[item.state] ? `${item.title}: ${stateLabels[item.state]}` : item.title).join(', ')}</div>
  </div>
{/snippet}

{#if released}
  <InlineNotification class="corrections-outstanding" kind="info" lowContrast hideCloseButton title="Waiting on the applicant for corrections">
    {@render detail(outstanding, true)}
    <div class="corrections-outstanding-note">
      Requested {longNumericTime(basicRequestData.correctionsRequestedAt!)}.
      {lastSave ? `The applicant last saved a correction ${longNumericTime(lastSave)}.` : 'The applicant has not saved anything yet.'}
    </div>
  </InlineNotification>
{:else if needsReturn.length}
  <InlineNotification class="corrections-outstanding" kind="warning" lowContrast hideCloseButton title="Return to applicant required">
    {@render detail(needsReturn, false)}
    <div class="corrections-outstanding-note">{needsReturn.length === 1 ? 'This answer is' : 'These answers are'} used by more than one requirement, so {needsReturn.length === 1 ? 'it' : 'they'} cannot be sent as a targeted correction. Choose "Return to applicant" under Reviewer Actions to have the applicant change {needsReturn.length === 1 ? 'it' : 'them'}.</div>
  </InlineNotification>
{:else if unsent}
  <InlineNotification class="corrections-outstanding" kind="warning" lowContrast hideCloseButton title="Corrections have not been sent to the applicant">
    {@render detail(outstanding, false)}
    <div class="corrections-outstanding-note">Choose "Request corrections from applicant" under Reviewer Actions when you are ready. The applicant will be able to change only these answers, and the request stays in review.</div>
  </InlineNotification>
{/if}

<style>
  :global(.corrections-outstanding) {
    max-width: none;
    margin-top: 0;
  }
  .corrections-outstanding-detail {
    flex-basis: 100%;
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    column-gap: 1rem;
    row-gap: 0.25rem;
    margin-top: 0.25rem;
    font-size: 0.875rem;
    line-height: 1.4;
  }
  .corrections-outstanding-label {
    color: var(--cds-text-secondary);
  }
  .corrections-outstanding-note {
    flex-basis: 100%;
    margin-top: 0.5rem;
    font-size: 0.875rem;
    line-height: 1.4;
  }
</style>
