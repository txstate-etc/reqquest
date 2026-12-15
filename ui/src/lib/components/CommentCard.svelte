<script lang="ts">
  import { ActionSet, type ActionItem } from '@txstate-mws/carbon-svelte'
  import { DateTime } from 'luxon'
  import { htmlEncode, isBlank } from 'txstate-utils'

  /**
   * The TEXT content of the comment.
   * @type {string}
   */
  export let content: string

  /**
   * The full name of the author.
   * @type {string}
   */
  export let authorName: string

  /**
   * The login name of the author (e.g. netid). Optional.
   * @type {string | undefined}
   */
  export let authorLogin: string | undefined = undefined

  /**
   * The timestamp this comment was created. Accepts a Luxon DateTime or an ISO string.
   * @type {DateTime | string}
   */
  export let createdAt: DateTime | string

  /**
   * Actions available on this comment (shown as an overflow menu in the top right).
   * @type {ActionItem[]}
   */
  export let actions: ActionItem[] = []

  /**
   * If true, the comment box will not have a background, drop shadow, or padding.
   * Use this when rendering a comment in a context that already provides its own framing.
   * @type {boolean}
   */
  export let noborder = false

  $: createdAtDt = typeof createdAt === 'string' ? DateTime.fromISO(createdAt) : createdAt

  // NOTE: Noticed that htmlEncode doesn't encode equal signs,
  // but included here just in case that changes as unencoding doesn't cause issues.
  function unencodeUrl (str: string) {
    if (isBlank(str)) return ''
    const map = new Map<string, string>([
      ['&amp;', '&'],
      ['&#x3D;', '=']
    ])
    return str.trim().replace(/&(amp|#x3D);/g, (m: string) => map.get(m) ?? '')
  }

  // People often put punctuation at the end or enclose url's in parentheses or quotes so do not include
  // https://www.youtube.com/watch?v&#x3D;pYBrK1O4UEQ&amp;list&#x3D;UUHdD1ujwX1fCB0CiamefSWA.
  //   => href="https://www.youtube.com/watch?v=pYBrK1O4UEQ&list=UUHdD1ujwX1fCB0CiamefSWA"
  // This runs on htmlEncoded text, so quotes arrive as entities (&quot;, &#x27;). Treat & as a
  // delimiter except for the &amp; and &#x3D; entities that legitimately appear inside urls.
  function clickableUrl(str: string) {
    return str.replace(/(\bhttps?:\/\/(&(?:amp|#x3D);|[^.,!?:&\n\r\t '")]+|[.,!?:][^&\n\r\t '")])+)/g, (m: string) => `<a href="${unencodeUrl(m)}" target="_blank">${m}</a>`)
  }

</script>

<div class="comment-card">
  <div class="comment-box" class:noborder class:hasactions={actions.length > 0}>
    <div class="comment-content"><p>{@html clickableUrl(htmlEncode(content))}</p></div>
    {#if actions.length}
      <div class="comment-actions">
        <ActionSet {actions} noPrimaryAction small forceOverflow />
      </div>
    {/if}
  </div>
  <div class="comment-meta">
    {authorName}{#if authorLogin}&nbsp;({authorLogin}){/if} &middot; {createdAtDt.toFormat('f')}
  </div>
</div>

<style>
  .comment-card {
    display: flex;
    flex-direction: column;
  }
  .comment-box {
    position: relative;
    background: white;
    padding: 0.75rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.08);
  }
  .comment-box.hasactions {
    padding-right: 2.5rem;
  }
  .comment-box.noborder {
    background: transparent;
    padding: 0;
    box-shadow: none;
  }
  .comment-box.noborder.hasactions {
    padding-right: 2.5rem;
  }
  .comment-content :global(p) {
    margin: 0;
    font-size: 100%;
    white-space: pre-line;
  }
  .comment-actions {
    position: absolute;
    top: 0.25rem;
    right: 0.25rem;
  }
  .comment-meta {
    font-size: 0.75rem;
    color: var(--cds-text-secondary);
    margin-top: 0.25rem;
  }
</style>
