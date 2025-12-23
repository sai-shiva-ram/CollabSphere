import React, { useMemo } from "react";

export default function KanbanBoard({ tasks, onMove, onCreate, onDelete }) {
  const cols = ["TODO","PROGRESS","DONE"];
  const byCol = useMemo(() => Object.fromEntries(cols.map(c=>[c, tasks.filter(t=>t.status===c)])), [tasks]);

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {cols.map(col => (
        <div key={col} className="border rounded p-3">
          <div className="font-semibold">{col}</div>
          <button className="text-sm underline mt-1" onClick={()=>onCreate(col)}>+ Add</button>
          <div className="mt-2 space-y-2">
            {byCol[col].map(t => (
              <div key={t._id} className="border rounded p-2">
                <div className="font-medium">{t.title}</div>
                {t.description && <div className="text-sm opacity-80">{t.description}</div>}
                <div className="flex gap-2 mt-2">
                  {cols.filter(c=>c!==col).map(c=>(
                    <button key={c} className="text-xs underline" onClick={()=>onMove(t, c)}>Move → {c}</button>
                  ))}
                  <button className="text-xs underline text-red-600" onClick={()=>onDelete(t)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
