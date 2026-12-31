import { addDays } from '@ricelnese/core'
import { defineParams } from '@sveltejs/kit/params'

export const params = defineParams({
  /** A day that exists, as YYYY-MM-DD. */
  date: (param) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(param) || Number.isNaN(Date.parse(param))) return
    return addDays(param, 0) === param ? param : undefined
  },
})
