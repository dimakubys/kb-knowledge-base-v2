import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface OverviewProps {
  articles: number;
  scripts: number;
  templates: number;
  drafts: number;
}

export function ContentOverview({ articles, scripts, templates, drafts }: OverviewProps) {
  const items = [
    { title: 'Публикации', value: articles, accent: 'bg-light-accent/30 text-light-accent' },
    { title: 'Скрипты', value: scripts, accent: 'bg-emerald-500/20 text-emerald-600' },
    { title: 'Шаблоны', value: templates, accent: 'bg-sky-500/20 text-sky-600' },
    { title: 'Черновики', value: drafts, accent: 'bg-amber-500/20 text-amber-600' }
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.title} className="bg-white/80 shadow-soft dark:bg-dark-card/80">
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">{item.title}</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{item.value}</span>
            <Badge className={item.accent}>{item.title}</Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
