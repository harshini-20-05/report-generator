import { Header } from '@/components/header';
import { ReportForm } from '@/components/report-form';
import { Share2, FileText, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-primary/10">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Effortless Reports with the Power of AI
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Stop wrestling with formatting and data. Provide an outline, and let ReportGenius deliver a polished Google Doc in minutes.
                  </p>
                </div>
              </div>
              <div className="mx-auto w-full max-w-sm lg:max-w-none">
                 <ReportForm />
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                  How It Works
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Three simple steps to your perfect report.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:gap-16 mt-12">
              <div className="grid gap-1 text-center">
                 <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground mb-4">
                  <FileText className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold">1. Outline</h3>
                <p className="text-sm text-muted-foreground">
                  Provide your report outline in plain English. Describe the sections you need.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground mb-4">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold">2. Generate</h3>
                <p className="text-sm text-muted-foreground">
                  Our AI gets to work, interpreting your outline to generate the full report content instantly.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                 <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground mb-4">
                    <Share2 className="h-6 w-6" />
                 </div>
                <h3 className="text-lg font-bold">3. Export</h3>
                <p className="text-sm text-muted-foreground">
                  Receive a link to a professionally formatted Google Document, ready for you to use and share.
                </p>
              </div>
            </div>
          </div>
        </section>

        <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
          <p className="text-xs text-muted-foreground">
            &copy; 2024 ReportGenius. All rights reserved.
          </p>
        </footer>
      </main>
    </div>
  );
}
