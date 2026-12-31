import { isValidElement, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';
import { sanitizeMarkdownUrl } from '../../utils/security';

interface MarkdownContentProps {
  content: string;
  isStreaming?: boolean;
}

function extractTextContent(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTextContent).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractTextContent(node.props.children);
  }
  return '';
}

function extractLanguage(node: ReactNode): string {
  if (isValidElement<{ className?: string }>(node)) {
    const className = node.props.className ?? '';
    const match = /language-([a-zA-Z0-9_+-]+)/.exec(className);
    if (match?.[1]) return match[1];
  }
  return 'text';
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const language = extractLanguage(children);
  const rawCode = extractTextContent(children).replace(/\n$/, '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-md border border-border">
      <div className="flex items-center justify-between border-b border-border bg-elevated px-3 py-1.5">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-ink-muted">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : 'Copy code block'}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary hover:bg-hover hover:text-ink cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto bg-[var(--hl-bg)] p-3 m-0">{children}</pre>
    </div>
  );
}

export function MarkdownContent({ content, isStreaming = false }: MarkdownContentProps) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        urlTransform={sanitizeMarkdownUrl}
        components={{
          pre({ children }) {
            return <CodeBlock>{children}</CodeBlock>;
          },
          table({ children }) {
            return (
              <div className="my-3 overflow-x-auto">
                <table>{children}</table>
              </div>
            );
          },
          a({ href, children }) {
            const safeHref = href ? sanitizeMarkdownUrl(href) : '';
            if (!safeHref) {
              return <span className="text-ink-secondary underline">{children}</span>;
            }
            const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
            return (
              <a
                href={safeHref}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
              >
                {children}
              </a>
            );
          },
          img({ src, alt }) {
            const safeSrc = src ? sanitizeMarkdownUrl(src) : '';
            if (!safeSrc) return null;
            return (
              <img
                src={safeSrc}
                alt={alt ?? ''}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="my-2 max-w-full rounded-md border border-border"
              />
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
      {isStreaming && <span className="streaming-cursor" aria-hidden="true" />}
    </div>
  );
}
