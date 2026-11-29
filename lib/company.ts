/** DOFVICTO operates from a single Nairobi packhouse — used on Books & reports. */
export const DOFVICTO_BRANCH = {
  code: 'Nairobi',
  label: 'Nairobi packhouse',
  legalNote: 'All books and expenses are recorded for the Nairobi branch unless noted.',
} as const

/** No credit sales — payment on delivery / immediate settlement. */
export const CASH_ONLY_POLICY =
  'Payment due on delivery (cash or M-Pesa). Credit terms are not offered.'