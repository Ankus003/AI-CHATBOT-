import { FileText, ListChecks, Mail, Table2 } from 'lucide-react';

interface StarterPrompt {
  label: string;
  description: string;
  prompt: string;
  icon: typeof Mail;
}

const STARTERS: StarterPrompt[] = [
  {
    label: 'Draft follow-up email',
    description: 'Clean status update with next steps and deadlines',
    prompt:
      'Draft a concise follow-up email to stakeholders summarising our Q1 launch timeline and asking for approval on scope by Friday.',
    icon: Mail,
  },
  {
    label: 'Build risk comparison table',
    description: 'Structured plan with owners, dates, and mitigations',
    prompt:
      'Create a comparison table of implementation risks, owners, target dates, and mitigations for our vendor onboarding rollout.',
    icon: Table2,
  },
  {
    label: 'Summarise meeting notes',
    description: 'Distil decisions and assigned action items',
    prompt:
      'Summarise these key decisions and action items clearly for leadership review with owners and due dates.',
    icon: ListChecks,
  },
  {
    label: 'Parameterised SQL query',
    description: 'Safe query pattern for operational reporting',
    prompt:
      'Write a clean TypeScript helper and parameterised SQL pattern to summarise monthly budget variance by department.',
    icon: FileText,
  },
];

interface WelcomeViewProps {
  workspaceName: string;
  onSelectPrompt: (prompt: string) => void;
}

export function WelcomeView({ workspaceName, onSelectPrompt }: WelcomeViewProps) {
  return (
    <div className="flex flex-1 flex-col justify-center overflow-y-auto px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-wider text-accent">
          {workspaceName}
        </p>
        <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
          How can I help with your work today?
        </h2>
        <p className="mt-1 text-[14px] text-ink-secondary">
          Draft communications, review policies, analyse operational trade-offs, or structure queries.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {STARTERS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onSelectPrompt(item.prompt)}
                className="flex items-start gap-3 rounded-md border border-border bg-bg p-3 text-left transition-colors hover:border-border-strong hover:bg-elevated cursor-pointer"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-ink">{item.label}</p>
                  <p className="mt-0.5 text-xs leading-snug text-ink-secondary">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
