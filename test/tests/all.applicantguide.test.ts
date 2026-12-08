import { expect, test } from './fixtures.js'

test.describe('Applicant guide', { tag: '@all' }, () => {
  test('Anyone - guide is served without login and carries the period section', async ({ playwright }) => {
    const anonymous = await playwright.request.newContext()
    const resp = await anonymous.get('http://api/help/applicant-guide.md')
    expect(resp.status()).toEqual(200)
    expect(resp.headers()['content-type']).toContain('text/markdown')
    const guide = await resp.text()
    // the period section is read from the database and sits between the fixed introduction and the definitions
    const periods = guide.indexOf('## Application periods')
    expect(periods).toBeGreaterThan(guide.indexOf('## How applying works'))
    expect(guide.indexOf('## Programs')).toBeGreaterThan(periods)
    expect(guide).not.toContain('could not be loaded')
    await anonymous.dispose()
  })
})
