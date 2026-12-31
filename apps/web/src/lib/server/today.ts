import { today } from '@ricelnese/core'

/** The players' own days differ, so the home page's preview and the feed go by this one. */
export const TIME_ZONE = 'Australia/Sydney'

/** The day of this build. pages.yml builds the site again each midnight in TIME_ZONE. */
export const buildDay = () => today(TIME_ZONE)
