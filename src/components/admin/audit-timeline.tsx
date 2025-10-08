import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

interface AuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  diff: Record<string, unknown>;
  createdAt: string | Date;
  user: { name: string; email: string };
}

export function AuditTimeline({ logs }: { logs: AuditLogItem[] }) {
  return (
    <Card className="bg-white/80 dark:bg-dark-card/80">
      <CardHeader>
        <CardTitle>Журнал действий</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {logs.map((log) => (
          <div key={log.id} className="rounded-2xl border border-slate-100 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{log.action}</span>
              <span className="text-xs text-slate-400">{formatDate(log.createdAt)}</span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-300">
              {log.user.name} ({log.user.email}) • {log.entityType} → {log.entityId}
            </p>
            <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-900/80 p-3 text-xs text-emerald-200">
              {JSON.stringify(log.diff, null, 2)}
            </pre>
          </div>
        ))}
        {logs.length === 0 ? <p className="text-sm text-slate-500">История пуста.</p> : null}
      </CardContent>
    </Card>
  );
}
