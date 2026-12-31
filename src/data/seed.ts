import type { Chat, Folder, ModelOption, User, Workspace } from '../types/chat';

export const SEED_USERS: User[] = [
  {
    id: 'usr_claire',
    name: 'Claire Bennett',
    email: 'claire.bennett@northstar-ops.example',
    title: 'Director of Operations',
    initials: 'CB',
    role: 'admin',
    workspaceIds: ['ws_ops', 'ws_legal', 'ws_finance'],
  },
  {
    id: 'usr_daniel',
    name: 'Daniel Okafor',
    email: 'daniel.okafor@northstar-ops.example',
    title: 'Senior Financial Analyst',
    initials: 'DO',
    role: 'member',
    workspaceIds: ['ws_finance'],
  },
];

export const SEED_MODELS: ModelOption[] = [
  {
    id: 'meridian-pro',
    name: 'Meridian Pro',
    shortName: 'Pro',
    description: 'Best for multi-step analysis, policy drafting, and detailed reviews.',
    contextWindow: '200k tokens',
    speedLabel: 'Balanced',
  },
  {
    id: 'meridian-fast',
    name: 'Meridian Fast',
    shortName: 'Fast',
    description: 'Quick turnaround for email replies, meeting notes, and short summaries.',
    contextWindow: '128k tokens',
    speedLabel: 'Fast',
  },
  {
    id: 'meridian-analyst',
    name: 'Meridian Analyst',
    shortName: 'Analyst',
    description: 'Extended reasoning for spreadsheets, SQL queries, and risk trade-offs.',
    contextWindow: '200k tokens',
    speedLabel: 'Deep',
  },
];

export const SEED_WORKSPACES: Workspace[] = [
  {
    id: 'ws_ops',
    name: 'Product Operations',
    description: 'Quarterly planning, launch readiness, and executive updates.',
    memberIds: ['usr_claire'],
  },
  {
    id: 'ws_legal',
    name: 'Legal & Compliance',
    description: 'Contract reviews, policy drafts, and audit preparation.',
    memberIds: ['usr_claire'],
  },
  {
    id: 'ws_finance',
    name: 'Finance & Planning',
    description: 'Budget variance notes, renewals, and forecasting.',
    memberIds: ['usr_claire', 'usr_daniel'],
  },
];

export const SEED_FOLDERS: Folder[] = [
  { id: 'fld_qbr', workspaceId: 'ws_ops', name: 'Quarterly Reviews' },
  { id: 'fld_notes', workspaceId: 'ws_ops', name: 'Meeting Notes' },
  { id: 'fld_policy', workspaceId: 'ws_legal', name: 'Policy Drafts' },
  { id: 'fld_vendors', workspaceId: 'ws_finance', name: 'Vendor Renewals' },
];

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function isoDaysAgo(days: number, hourOffset = 0): string {
  return new Date(Date.now() - (days * 24 + hourOffset) * 60 * 60 * 1000).toISOString();
}

export const SEED_CHATS: Chat[] = [
  {
    id: 'chat_q4_summary',
    workspaceId: 'ws_ops',
    ownerId: 'usr_claire',
    folderId: 'fld_qbr',
    title: 'Q4 Operational Review Executive Summary',
    modelId: 'meridian-pro',
    pinned: true,
    createdAt: isoHoursAgo(6),
    updatedAt: isoHoursAgo(1),
    activeLeafId: 'msg_q4_a2_b2',
    messages: [
      {
        id: 'msg_q4_u1',
        chatId: 'chat_q4_summary',
        parentId: null,
        role: 'user',
        content:
          'Draft a concise executive summary for the Q4 Operations Review covering support SLA performance (98.4% vs 97.5% target), onboarding cycle time (reduced from 14 days to 9 days), and the upcoming ERP migration risk.',
        createdAt: isoHoursAgo(6),
      },
      {
        id: 'msg_q4_a1',
        chatId: 'chat_q4_summary',
        parentId: 'msg_q4_u1',
        role: 'assistant',
        modelId: 'meridian-pro',
        rating: 'up',
        createdAt: isoHoursAgo(5.9),
        content: `## Q4 Operations Executive Summary

**Overall status:** On track across core service metrics, with one schedule risk flagged for Q1.

### Key Outcomes
| Metric | Q3 Actual | Q4 Target | Q4 Actual | Status |
| --- | --- | --- | --- | --- |
| Support SLA compliance | 96.8% | 97.5% | **98.4%** | Exceeded (+0.9 pts) |
| Customer onboarding cycle | 14 days | 11 days | **9 days** | Exceeded (-5 days QoQ) |

- **Service reliability:** Tier-1 response times stabilised after introducing shift handoff checklists in October.
- **Onboarding throughput:** Consolidating security questionnaires into a single intake template removed 3.5 days of back-and-forth per enterprise account.

### Primary Risk — ERP Migration
The scheduled Q1 finance and inventory cutover carries a **medium-high schedule risk** due to incomplete historical vendor mapping (~12% of active records remain unverified).

**Recommended mitigation**
1. Freeze non-essential vendor schema changes by **15 January**.
2. Assign two dedicated analysts to complete reconciliation before dry-run #2.
3. Retain a 10-day parallel reporting window post-cutover.`,
      },
      {
        id: 'msg_q4_u2',
        chatId: 'chat_q4_summary',
        parentId: 'msg_q4_a1',
        role: 'user',
        content: 'Rewrite the ERP risk section as a 3-sentence steering committee update.',
        createdAt: isoHoursAgo(2),
      },
      {
        id: 'msg_q4_a2_b1',
        chatId: 'chat_q4_summary',
        parentId: 'msg_q4_u2',
        role: 'assistant',
        modelId: 'meridian-pro',
        rating: null,
        createdAt: isoHoursAgo(1.9),
        content: `The Q1 ERP migration remains our top operational risk because 12% of active vendor records still lack verified historical mapping. Without remediation before the second dry run, cutover could slip by up to three weeks and disrupt month-end close reporting. We recommend freezing vendor schema changes on 15 January, assigning two analysts to finish reconciliation, and maintaining a 10-day parallel reporting buffer.`,
      },
      {
        id: 'msg_q4_a2_b2',
        chatId: 'chat_q4_summary',
        parentId: 'msg_q4_u2',
        role: 'assistant',
        modelId: 'meridian-pro',
        rating: 'up',
        createdAt: isoHoursAgo(1),
        content: `> **Steering Committee Update — ERP Migration Risk**
>
> The Q1 ERP cutover is tracking **amber** because 12% of active vendor records still require historical mapping verification ahead of dry-run #2. We are mitigating schedule exposure with a 15 January schema freeze, two dedicated reconciliation analysts, and a 10-day parallel close window after launch. No budget increase is requested at this stage; updated readiness metrics will be shared on 22 January.`,
      },
    ],
  },
  {
    id: 'chat_sql_retention',
    workspaceId: 'ws_ops',
    ownerId: 'usr_claire',
    folderId: 'fld_qbr',
    title: 'Parameterised SQL for renewal pipeline',
    modelId: 'meridian-analyst',
    pinned: false,
    createdAt: isoHoursAgo(4),
    updatedAt: isoHoursAgo(2.5),
    activeLeafId: 'msg_sql_a1',
    messages: [
      {
        id: 'msg_sql_u1',
        chatId: 'chat_sql_retention',
        parentId: null,
        role: 'user',
        content:
          'Write a parameterised PostgreSQL query to list enterprise accounts renewing in the next 60 days, grouped by owner, with total ARR and open support tickets.',
        createdAt: isoHoursAgo(4),
      },
      {
        id: 'msg_sql_a1',
        chatId: 'chat_sql_retention',
        parentId: 'msg_sql_u1',
        role: 'assistant',
        modelId: 'meridian-analyst',
        rating: null,
        createdAt: isoHoursAgo(3.9),
        content: `Here is a parameterised PostgreSQL query using positional placeholders (\`$1\`, \`$2\`) so caller inputs are never concatenated into SQL:

\`\`\`sql
WITH upcoming_renewals AS (
  SELECT
    a.account_id,
    a.account_owner,
    a.arr_usd,
    a.renewal_date
  FROM accounts AS a
  WHERE a.segment = $1
    AND a.status = 'active'
    AND a.renewal_date >= CURRENT_DATE
    AND a.renewal_date < CURRENT_DATE + ($2 * INTERVAL '1 day')
),
open_tickets AS (
  SELECT
    t.account_id,
    COUNT(*) AS open_ticket_count
  FROM support_tickets AS t
  WHERE t.state IN ('open', 'pending')
  GROUP BY t.account_id
)
SELECT
  r.account_owner,
  COUNT(r.account_id) AS renewing_accounts,
  SUM(r.arr_usd) AS total_renewal_arr,
  COALESCE(SUM(o.open_ticket_count), 0) AS total_open_tickets
FROM upcoming_renewals AS r
LEFT JOIN open_tickets AS o
  ON o.account_id = r.account_id
GROUP BY r.account_owner
ORDER BY total_renewal_arr DESC;
\`\`\`

Bind \`$1 = 'enterprise'\` and \`$2 = 60\` in your query client. Using \`COALESCE\` ensures owners with zero open tickets still appear accurately in the rollup.`,
      },
    ],
  },
  {
    id: 'chat_standup_notes',
    workspaceId: 'ws_ops',
    ownerId: 'usr_claire',
    folderId: 'fld_notes',
    title: 'Weekly platform sync action items',
    modelId: 'meridian-fast',
    pinned: false,
    createdAt: isoDaysAgo(1, 2),
    updatedAt: isoDaysAgo(1, 1),
    activeLeafId: 'msg_notes_a1',
    messages: [
      {
        id: 'msg_notes_u1',
        chatId: 'chat_standup_notes',
        parentId: null,
        role: 'user',
        content:
          'Turn these rough notes into clean action items with owners and due dates: Priyah will update SSO runbook by Friday. Sam needs to confirm sandbox quota increase with IT before Wednesday. We should pause non-critical dashboard changes until after month-end.',
        createdAt: isoDaysAgo(1, 2),
      },
      {
        id: 'msg_notes_a1',
        chatId: 'chat_standup_notes',
        parentId: 'msg_notes_u1',
        role: 'assistant',
        modelId: 'meridian-fast',
        rating: null,
        createdAt: isoDaysAgo(1, 1.9),
        content: `### Action Items

- [ ] **Priyah** — Update the SSO incident runbook and share in the team wiki. *(Due: Friday)*
- [ ] **Sam** — Confirm sandbox quota increase with IT. *(Due: Wednesday)*
- [ ] **All teams** — Hold non-critical dashboard modifications until after month-end close. *(Effective immediately)*

### Decision Logged
Dashboard change freeze remains in effect through month-end reconciliation to prevent reporting drift.`,
      },
    ],
  },
  {
    id: 'chat_vendor_checklist',
    workspaceId: 'ws_ops',
    ownerId: 'usr_claire',
    folderId: null,
    title: 'RFP evaluation scorecard template',
    modelId: 'meridian-pro',
    pinned: false,
    createdAt: isoDaysAgo(4),
    updatedAt: isoDaysAgo(4),
    activeLeafId: 'msg_rfp_a1',
    messages: [
      {
        id: 'msg_rfp_u1',
        chatId: 'chat_vendor_checklist',
        parentId: null,
        role: 'user',
        content: 'Suggest weighted evaluation criteria for comparing three SaaS procurement vendors.',
        createdAt: isoDaysAgo(4),
      },
      {
        id: 'msg_rfp_a1',
        chatId: 'chat_vendor_checklist',
        parentId: 'msg_rfp_u1',
        role: 'assistant',
        modelId: 'meridian-pro',
        rating: null,
        createdAt: isoDaysAgo(4),
        content: `A balanced 100-point scorecard helps stakeholders compare proposals consistently:

| Category | Weight | Key Evidence to Score |
| --- | --- | --- |
| Security & Compliance | 25% | SOC 2 Type II report, SSO/SCIM, data residency, incident SLA |
| Functional Fit | 25% | Approval workflows, ERP connectors, audit trail completeness |
| Total Cost of Ownership | 20% | Multi-year license fees, implementation, renewal price caps |
| Implementation & Support | 15% | Reference calls, rollout timeline, dedicated onboarding |
| Vendor Stability | 15% | Roadmap alignment, financial health, exit/data export terms |

Score each row from **1 (gap)** to **5 (exceeds)** and flag any mandatory compliance miss as a gating disqualifier regardless of total score.`,
      },
    ],
  },
  {
    id: 'chat_remote_policy',
    workspaceId: 'ws_legal',
    ownerId: 'usr_claire',
    folderId: 'fld_policy',
    title: 'Hybrid work policy revision notes',
    modelId: 'meridian-pro',
    pinned: false,
    createdAt: isoDaysAgo(12),
    updatedAt: isoDaysAgo(12),
    activeLeafId: 'msg_pol_a1',
    messages: [
      {
        id: 'msg_pol_u1',
        chatId: 'chat_remote_policy',
        parentId: null,
        role: 'user',
        content: 'Summarise the three key clarifications employees asked for after the draft hybrid work policy circulated.',
        createdAt: isoDaysAgo(12),
      },
      {
        id: 'msg_pol_a1',
        chatId: 'chat_remote_policy',
        parentId: 'msg_pol_u1',
        role: 'assistant',
        modelId: 'meridian-pro',
        rating: null,
        createdAt: isoDaysAgo(12),
        content: `The feedback centred on three areas that should be tightened before final sign-off:

1. **Core collaboration hours:** Clarify whether overlap expectations follow the employee's home time zone or their team's primary office.
2. **Temporary remote weeks:** Define the approval path and tax/security checklist for working from another country (e.g. up to 20 business days/year).
3. **Equipment reimbursement:** State whether home-office stipends refresh every 24 months or apply only once at hire.`,
      },
    ],
  },
  {
    id: 'chat_cloud_renewal',
    workspaceId: 'ws_finance',
    ownerId: 'usr_daniel',
    folderId: 'fld_vendors',
    title: 'Annual cloud hosting variance memo',
    modelId: 'meridian-analyst',
    pinned: false,
    createdAt: isoDaysAgo(2),
    updatedAt: isoDaysAgo(2),
    activeLeafId: 'msg_fin_a1',
    messages: [
      {
        id: 'msg_fin_u1',
        chatId: 'chat_cloud_renewal',
        parentId: null,
        role: 'user',
        content: 'Draft a short note explaining why Q4 cloud spend was 6.2% over budget due to analytics backfill jobs.',
        createdAt: isoDaysAgo(2),
      },
      {
        id: 'msg_fin_a1',
        chatId: 'chat_cloud_renewal',
        parentId: 'msg_fin_u1',
        role: 'assistant',
        modelId: 'meridian-analyst',
        rating: null,
        createdAt: isoDaysAgo(2),
        content: `Q4 infrastructure spend closed **6.2% above plan**, driven primarily by one-time compute required for the two-year analytics backfill completed in November. Excluding that backfill, steady-state run-rate landed within **1.1% of budget**, and scheduled rightsizing in January is projected to recover the variance by mid-Q1.`,
      },
    ],
  },
];
