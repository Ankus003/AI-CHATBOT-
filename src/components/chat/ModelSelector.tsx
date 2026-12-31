import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { ModelOption } from '../../types/chat';
import { cn } from '../../utils/cn';

interface ModelSelectorProps {
  models: ModelOption[];
  selectedModelId: string;
  onSelect: (modelId: string) => void;
  disabled?: boolean;
}

export function ModelSelector({
  models,
  selectedModelId,
  onSelect,
  disabled = false,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = models.find((m) => m.id === selectedModelId) ?? models[0];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!selected) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select model, currently ${selected.name}`}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-bg px-2.5 text-[13px] font-medium text-ink transition-colors hover:bg-hover disabled:opacity-50 cursor-pointer"
      >
        <span>{selected.name}</span>
        <span className="hidden rounded bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-ink-muted sm:inline">
          {selected.speedLabel}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available models"
          className="absolute right-0 z-30 mt-1.5 w-72 rounded-md border border-border bg-bg p-1 shadow-md"
        >
          {models.map((model) => {
            const isSelected = model.id === selected.id;
            return (
              <button
                key={model.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelect(model.id);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-start gap-2.5 rounded px-2.5 py-2 text-left transition-colors cursor-pointer',
                  isSelected ? 'bg-accent-subtle' : 'hover:bg-hover',
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-medium text-ink">{model.name}</span>
                    <span className="rounded border border-border px-1.5 py-0.2 text-[10px] text-ink-muted">
                      {model.speedLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-ink-secondary">
                    {model.description}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-ink-muted">
                    {model.contextWindow}
                  </p>
                </div>
                {isSelected && (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
