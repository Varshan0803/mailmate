import { ReactNode } from "react";

export function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="mb-6 font-semibold text-gray-900">{title}</h2>

      <div className="h-[300px] w-full">
        {children}
      </div>
    </div>
  );
}
