<script lang="ts">
  import { resolve } from '$app/paths'
  import { page } from '$app/stores'
  import type { LayoutData } from './$types.js'
  import { IntroPanel, applicantStatuses, getReviewerStatusTags, isProgramComplete, longNumericTime } from '$internal'
  import { uiRegistry } from '$local'
  import { enumAppRequestPhase } from '@reqquest/ui'
  import { TabLinks, type TabProgressKind } from '@txstate-mws/carbon-svelte'
  import { isIneligibleByApplicantRequirement } from '$internal'

  export let data: LayoutData

  // trails the program's name on its tab
  function programProgress (application: Parameters<typeof isProgramComplete>[0]): { kind: TabProgressKind, label: string } {
    return isProgramComplete(application)
      ? { kind: 'completed', label: 'Complete' }
      : { kind: 'in-progress', label: 'Not complete' }
  }

  $: ({ basicRequestData, requestId } = data)
  $: eligibleApplications = basicRequestData.applications.filter(a => !isIneligibleByApplicantRequirement(a))
  $: ineligibleApplications = basicRequestData.applications.filter(a => isIneligibleByApplicantRequirement(a))
  $: activeIneligible = ineligibleApplications.find(a => resolve(`/requests/${requestId}/approve/${a.programKey}`) === $page.url.pathname)
  $: navTabs = [
    ...(eligibleApplications.map(a => ({
      label: a.navTitle,
      href: resolve(`/requests/${requestId}/approve/${a.programKey}`),
      progress: programProgress(a)
    }))),
    {
      label: 'Activity log',
      href: resolve(`/requests/${requestId}/approve/activity`)
    }
  ]
  $: ineligibleTab = {
    label: activeIneligible?.navTitle ?? 'Ineligible programs',
    aside: true,
    ...(activeIneligible ? { progress: programProgress(activeIneligible) } : {}),
    items: ineligibleApplications.map(a => ({
      label: a.navTitle,
      href: resolve(`/requests/${requestId}/approve/${a.programKey}`)
    }))
  }
  $: loading = false

</script>

<IntroPanel
  title={basicRequestData.period.name + (basicRequestData.period.code ? ` (${basicRequestData.period.code})` : '')}
  subtitle={`Review and complete the ${uiRegistry.getWord('appRequest').toLowerCase()} below or advance it in the workflow.`}
  tags={getReviewerStatusTags(basicRequestData.status, basicRequestData.phase, basicRequestData.closedAt)}
>
  <div class="block-end flex items-center" slot="block-end">
    <section class="text-base text-center flex-col gap-2 mr-[12px]">
      <dl class="flex gap-4  text-sm">
        <div class="flex flex-col bg-[var(--cds-layer-accent-01,#d9d9d9)] py-4 px-4  justify-center">
          <dt class="font-bold">
            {#if basicRequestData.closedAt}
              Closed
            {:else if applicantStatuses.has(basicRequestData.status)}
              Submit By
            {:else if basicRequestData.phase !== enumAppRequestPhase.COMPLETE}
              Review By
            {:else}
              Auto-Closes
            {/if}:
          </dt>
          <dd>
            {#if basicRequestData.closedAt}
              <time datetime={basicRequestData.closedAt}>{longNumericTime(basicRequestData.closedAt)}</time>
            {:else if applicantStatuses.has(basicRequestData.status)}
              {#if basicRequestData.period.closeDate}
                <time datetime={basicRequestData.period.closeDate}>{longNumericTime(basicRequestData.period.closeDate)}</time>
              {:else}
                No deadline
              {/if}
            {:else if basicRequestData.phase !== enumAppRequestPhase.COMPLETE}
              {#if basicRequestData.period.archiveDate}
                <time datetime={basicRequestData.period.archiveDate}>{longNumericTime(basicRequestData.period.archiveDate)}</time>
              {:else}
                No deadline
              {/if}
            {:else}
              {#if basicRequestData.period.archiveDate}
                <time datetime={basicRequestData.period.archiveDate}>{longNumericTime(basicRequestData.period.archiveDate)}</time>
              {:else}
                Never
              {/if}
            {/if}
          </dd>
        </div>
      </dl>
    </section>
  </div>
</IntroPanel>
<TabLinks tabs={[...navTabs, ineligibleTab]} />
<slot />
<style>
  .block-end :global(.bx--label) {
    position: absolute;
    top: 0;
    left: 0;
    transform: translateY(-100%);
  }
</style>
