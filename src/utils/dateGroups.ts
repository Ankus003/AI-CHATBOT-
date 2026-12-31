import type { ChatGroup, ChatSummary, DateGroupKey } from '../types/chat';

const GROUP_ORDER: DateGroupKey[] = ['Pinned', 'Today', 'Yesterday', 'Previous 7 days', 'Older'];

function startOfLocalDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function groupChatsByDate(chats: ChatSummary[], now: Date = new Date()): ChatGroup[] {
  const todayStart = startOfLocalDay(now);
  const yesterdayStart = todayStart - 24 * 60 * 60 * 1000;
  const weekStart = todayStart - 7 * 24 * 60 * 60 * 1000;

  const buckets = new Map<DateGroupKey, ChatSummary[]>();
  for (const key of GROUP_ORDER) {
    buckets.set(key, []);
  }

  const sorted = [...chats].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  for (const chat of sorted) {
    if (chat.pinned) {
      buckets.get('Pinned')?.push(chat);
      continue;
    }

    const updatedMs = new Date(chat.updatedAt).getTime();
    if (updatedMs >= todayStart) {
      buckets.get('Today')?.push(chat);
    } else if (updatedMs >= yesterdayStart) {
      buckets.get('Yesterday')?.push(chat);
    } else if (updatedMs >= weekStart) {
      buckets.get('Previous 7 days')?.push(chat);
    } else {
      buckets.get('Older')?.push(chat);
    }
  }

  return GROUP_ORDER.map((label) => ({
    label,
    chats: buckets.get(label) ?? [],
  })).filter((group) => group.chats.length > 0);
}

export function formatMessageTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}
