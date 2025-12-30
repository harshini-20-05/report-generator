"use client";

import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Wand2,
  Globe,
  FileText,
  Settings2,
} from "lucide-react";

import { createReportFromOutline } from "@/ai/flows/create-report-from-outline";
import { createGoogleDoc } from "@/ai/actions/create-google-doc";
import { useToast } from "@/hooks/use-toast";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";

const formSchema = z.object({
  outline: z.string().min(10, {
    message: "Report outline must be at least 10 characters.",
  }),
  title: z.string().min(5, {
    message: "Title must be at least 5 characters.",
  }),
});


type Status =
  | "idle"
  | "generating-draft"
  | "draft-success"
  | "creating-doc"
  | "doc-success"
  | "error";

const isConfigured =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID_EXISTS === 'true';

export function ReportForm() {
  const { toast } = useToast();
  const [status, setStatus] = useState<Status>("idle");
  const [draftContent, setDraftContent] = useState<string | null>(null);
  const [docUrl, setDocUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // Check for auth error in URL params on component mount
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');
    if (error) {
      setErrorMessage(`Authentication failed: ${error}`);
      setStatus('error');
      // Clean up the URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      outline: "",
      title: "",
    },
  });

  async function handleGenerateDraft(values: z.infer<typeof formSchema>) {
    setStatus("generating-draft");
    setDraftContent(null);
    setDocUrl(null);
    setErrorMessage(null);

    try {
      const result = await createReportFromOutline({
        outline: values.outline,
      });

      setDraftContent(result.reportContent);
      setStatus("draft-success");
    } catch (error) {
      console.error('Full error object:', error);
      const message =
        error instanceof Error ? error.message : "An unknown error occurred.";
      setErrorMessage(message);
      setStatus("error");
    }
  }

  async function handleCreateDoc() {
    if (!draftContent) {
        setErrorMessage("No draft content available to create a document.");
        setStatus("error");
        return;
    }

    setStatus("creating-doc");
    setErrorMessage(null);

    try {
        const { title } = form.getValues();
        const result = await createGoogleDoc({
            title,
            content: draftContent,
        });

        if (result.authUrl) {
            console.log("Redirecting for authentication...");
            window.location.href = result.authUrl;
            return;
        }

        if (result.error) {
          throw new Error(result.error);
        }

        setDocUrl(result.url || null);
        setStatus("doc-success");
    } catch (error) {
      console.error('Full error object:', error);
      const message =
        error instanceof Error ? error.message : "An unknown error occurred.";
      setErrorMessage(message);
      setStatus("error");
    }
  }


  const handleCopy = () => {
    if (docUrl) {
      navigator.clipboard.writeText(docUrl);
      toast({
        title: "Copied to clipboard!",
        description: "The document URL has been copied.",
      });
    }
  };

  const resetForm = () => {
    setStatus("idle");
    setDraftContent(null);
    setDocUrl(null);
    setErrorMessage(null);
    form.reset();
  }

  const isLoading = status === "generating-draft" || status === "creating-doc";

  if (!isConfigured) {
    return (
       <Card className="w-full shadow-2xl">
          <CardHeader>
             <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50">
                    <Settings2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <CardTitle className="font-headline text-2xl">
                    Configuration Required
                </CardTitle>
             </div>
             <CardDescription>
                To enable all features, you need to set up your API keys and OAuth credentials.
             </CardDescription>
          </CardHeader>
          <CardContent>
             <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Action Needed</AlertTitle>
                <AlertDescription>
                   <p>Please add the following to the <code>.env</code> file in the root of your project:</p>
                   <pre className="mt-2 text-xs whitespace-pre-wrap font-mono bg-muted/50 p-3 rounded-md">
                    {`GEMINI_API_KEY="your_gemini_api_key"\nGOOGLE_CLIENT_ID="your_oauth_client_id"\nGOOGLE_CLIENT_SECRET="your_oauth_client_secret"`}
                   </pre>
                   <p className="mt-2 text-xs text-muted-foreground">You can get a Gemini key from Google AI Studio and OAuth credentials from your Google Cloud project.</p>
                </AlertDescription>
             </Alert>
          </CardContent>
       </Card>
    )
  }

  if (status === "doc-success" && docUrl) {
    return (
      <div className="flex flex-col gap-4 items-start w-full">
        <Card className="w-full shadow-2xl animate-in fade-in-50 duration-500">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/50">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="font-headline text-2xl">
                Document Created!
              </CardTitle>
            </div>
            <CardDescription>
              Your Google Doc is ready. You can view it online or copy the link.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 rounded-md border bg-muted/50 p-3">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <a
                href={docUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 truncate text-sm text-blue-600 hover:underline dark:text-blue-400"
              >
                {docUrl}
              </a>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={handleCopy}
                aria-label="Copy link"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-4">
            <Button asChild>
              <a href={docUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" /> Open Document
              </a>
            </Button>
            <Button
              variant="outline"
              onClick={resetForm}
            >
              Create Another Report
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (status === "draft-success" && draftContent) {
     return (
        <div className="flex flex-col gap-4 items-start w-full">
            <Card className="w-full shadow-2xl animate-in fade-in-50 duration-500">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50">
                        <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <CardTitle className="font-headline text-2xl">Generated Draft</CardTitle>
                </div>
                 <CardDescription>
                   Review the generated content below. When you're ready, create the Google Doc.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-48 w-full rounded-md border bg-muted/30 p-4">
                    <pre className="text-sm whitespace-pre-wrap font-sans">{draftContent}</pre>
                </ScrollArea>
            </CardContent>
            <CardFooter className="flex-col items-stretch gap-2">
                 <Button onClick={handleCreateDoc} disabled={isLoading}>
                    {status === 'creating-doc' ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating Document...
                        </>
                    ) : (
                        <>
                            <ExternalLink className="mr-2 h-4 w-4" /> Create Google Doc
                        </>
                    )}
                </Button>
                 <Button variant="outline" onClick={resetForm}>
                    Start Over
                </Button>
            </CardFooter>
            </Card>
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 items-start w-full">
      <Card className="w-full shadow-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
             <CardTitle className="font-headline text-2xl">
              Create Your Report
            </CardTitle>
            <div className="text-sm font-medium text-muted-foreground bg-primary/10 px-3 py-1 rounded-full">Google AI Pro</div>
          </div>

          <CardDescription>
            Provide an outline and let AI do the rest.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleGenerateDraft)}>
            <CardContent className="space-y-6">
               <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Report Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., 'Q2 2024 Sales Report'"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="outline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Report Outline</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'Introduction, Sales Performance, Key Wins, Challenges, Conclusion'"
                        className="min-h-[120px] resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {status === "generating-draft" ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Draft...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Generate Draft
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      
      {status === "error" && errorMessage && (
        <Alert variant="destructive" className="animate-in fade-in-50">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Uh oh! Something went wrong.</AlertTitle>
          <AlertDescription>
            <div className="flex flex-col gap-2">
              <p>There was a problem with your request. See details below:</p>
              <pre className="text-xs whitespace-pre-wrap font-mono bg-destructive-foreground/10 p-2 rounded-md">
                {errorMessage}
              </pre>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
