type Status = 'verified' | 'under_review' | 'disputed' | 'awaiting_info' | 'not_confirmed'

const CONFIG: Record<Status, { label: string; className: string }> = {
  verified:      { label: 'Verified',              className: 'badge badge-verified' },
  under_review:  { label: 'Under Review',           className: 'badge badge-review' },
  disputed:      { label: 'Disputed',               className: 'badge badge-disputed' },
  awaiting_info: { label: 'Awaiting Information',   className: 'badge badge-awaiting' },
  not_confirmed: { label: 'Not Confirmed',          className: 'badge badge-awaiting' },
}

export default function VerificationBadge({ status }: { status: Status }) {
  const cfg = CONFIG[status] ?? CONFIG.not_confirmed
  return <span className={cfg.className}>{cfg.label}</span>
}
