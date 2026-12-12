import { noAnalytics, type Analytics } from '~/app/analytics'

/**
 * The analytics of the app in the browser. No tool is selected yet (the owner
 * confirms the tool first, issue #18), so it counts nothing and makes no
 * request. A real implementation must be cookieless and send only the page or
 * event name.
 */
export const browserAnalytics: Analytics = noAnalytics
