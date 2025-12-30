import { BookText } from 'lucide-react';

export function Header() {
  return (
    <header className="flex h-16 shrink-0 items-center border-b bg-card px-4 md:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <BookText className="h-5 w-5" />
        </div>
        <h1 className="font-headline text-2xl font-bold text-foreground">
          ReportGenius
        </h1>
      </div>
    </header>
  );
}
