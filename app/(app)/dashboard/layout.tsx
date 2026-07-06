import { ReactNode } from 'react';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-5xl items-center mx-auto justify-center px-4 sm:px-2 min-h-80 ">
      {children}
    </div>
  );
}
