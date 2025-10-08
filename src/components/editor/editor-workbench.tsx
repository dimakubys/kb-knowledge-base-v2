'use client';

import { useEffect, useMemo, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/hooks/use-debounce';
import { useToast } from '@/components/ui/use-toast';
import { ContentStatus } from '@prisma/client';

interface EditorWorkbenchProps {
  type: 'article' | 'script' | 'template';
  id: string;
  initialData: any;
  sections: { id: string; title: string }[];
}

export function EditorWorkbench({ type, id, initialData, sections }: EditorWorkbenchProps) {
  const [data, setData] = useState(initialData);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const debounced = useDebounce(data, 1000);
  const endpoint = useMemo(() => {
    switch (type) {
      case 'article':
        return `/api/articles/${initialData.slug}`;
      case 'script':
        return `/api/scripts/${initialData.slug}`;
      default:
        return `/api/templates/${initialData.slug}`;
    }
  }, [type, initialData.slug]);

  useEffect(() => {
    if (debounced === initialData) return;
    const save = async () => {
      setSaving(true);
      const payload: Record<string, unknown> = {};
      if (type === 'article') {
        payload.title = debounced.title;
        payload.content = debounced.content;
        payload.tags = debounced.tags;
        payload.sectionId = debounced.sectionId ?? null;
        payload.status = debounced.status;
      } else if (type === 'script') {
        payload.title = debounced.title;
        payload.steps = debounced.steps;
        payload.tags = debounced.tags;
        payload.status = debounced.status;
      } else {
        payload.title = debounced.title;
        payload.body = debounced.body;
        payload.tags = debounced.tags;
      }
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setSaving(false);
      if (!response.ok) {
        toast({ title: 'Ошибка сохранения', description: 'Не удалось сохранить изменения' });
      }
    };
    void save();
  }, [debounced, endpoint, initialData, toast, type]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Редактирование: {data.title}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-300">
          Автосохранение каждые несколько секунд. Статус: {saving ? 'сохраняем…' : 'сохранено'}.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Заголовок</label>
            <Input value={data.title} onChange={(event) => setData({ ...data, title: event.target.value })} />
          </div>
          {type === 'article' || type === 'template' ? (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600">Содержимое</label>
              <Textarea
                value={type === 'article' ? data.content : data.body}
                onChange={(event) =>
                  setData({ ...data, [type === 'article' ? 'content' : 'body']: event.target.value })
                }
                className="min-h-[320px]"
              />
            </div>
          ) : null}
          {type === 'script' ? (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600">Шаги</label>
              <Textarea
                value={(data.steps as string[]).join('\n')}
                onChange={(event) => setData({ ...data, steps: event.target.value.split('\n').filter(Boolean) })}
                className="min-h-[280px]"
              />
              <p className="text-xs text-slate-400">Каждая строка — отдельный шаг.</p>
            </div>
          ) : null}
        </div>
        <div className="space-y-4">
          {type === 'article' ? (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600">Раздел</label>
              <select
                className="w-full rounded-2xl border border-slate-200 bg-white/80 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                value={data.sectionId ?? ''}
                onChange={(event) => setData({ ...data, sectionId: event.target.value || null })}
              >
                <option value="">Без раздела</option>
                {sections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.title}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Теги</label>
            <Input
              value={(data.tags as string[]).join(', ')}
              onChange={(event) => setData({ ...data, tags: event.target.value.split(',').map((tag) => tag.trim()) })}
            />
          </div>
          {type !== 'template' ? (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600">Статус</label>
              <select
                className="w-full rounded-2xl border border-slate-200 bg-white/80 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                value={data.status}
                onChange={(event) => setData({ ...data, status: event.target.value as ContentStatus })}
              >
                {Object.values(ContentStatus).map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Действия</label>
            <div className="flex flex-wrap gap-2">
              {type !== 'template' ? (
                <Button
                  onClick={async () => {
                    const res = await fetch(`/api/${type === 'article' ? 'articles' : 'scripts'}/${id}/publish`, {
                      method: 'POST'
                    });
                    if (res.ok) {
                      toast({ title: 'Опубликовано' });
                    } else {
                      toast({ title: 'Ошибка публикации', description: 'Не удалось опубликовать.' });
                    }
                  }}
                >
                  Опубликовать
                </Button>
              ) : null}
              <Button
                variant="secondary"
                onClick={() => {
                  const text =
                    type === 'article' ? data.content : type === 'script' ? (data.steps as string[]).join('\n') : data.body;
                  navigator.clipboard.writeText(text ?? '');
                  toast({ title: 'Содержимое скопировано' });
                }}
              >
                Копировать контент
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
