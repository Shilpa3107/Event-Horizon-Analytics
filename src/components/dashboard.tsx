"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Eye,
  Loader2,
  Users,
  BarChart,
} from "lucide-react";

import type { StatSummary, TopPath } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  siteId: z.string().min(1, "Site ID is required."),
  date: z.date(),
});

type FormValues = z.infer<typeof formSchema>;

const StatCard = ({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

const StatsSkeleton = () => (
  <div className="space-y-6">
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-16" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-12" />
        </CardContent>
      </Card>
    </div>
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
      </CardHeader>
      <CardContent className="space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </CardContent>
    </Card>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState<StatSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      siteId: "site-abc-123",
      date: new Date(),
    },
  });

  async function onSubmit(values: FormValues) {
    setLoading(true);
    setError(null);
    setStats(null);
    try {
      const dateString = format(values.date, "yyyy-MM-dd");
      const response = await fetch(
        `/api/stats?site_id=${values.siteId}&date=${dateString}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch stats. Please try again.");
      }
      const data: StatSummary = await response.json();
      setStats(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An unknown error occurred.";
      setError(message);
      toast({
        variant: "destructive",
        title: "Error",
        description: message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateEvents() {
    toast({
      title: "Generating Events...",
      description: "Sending 20 sample events to the ingestion API.",
    });

    const eventsToGenerate = 20;
    const siteId = form.getValues("siteId") || "site-abc-123";
    const users = ["user-xyz-789", "user-abc-456", "user-123-def", "user-456-ghi", "user-789-jkl"];
    const paths = ["/pricing", "/blog/post-1", "/", "/about", "/contact", "/features"];

    try {
      for (let i = 0; i < eventsToGenerate; i++) {
        const event = {
          site_id: siteId,
          event_type: "page_view",
          path: paths[Math.floor(Math.random() * paths.length)],
          user_id: users[Math.floor(Math.random() * users.length)],
          timestamp: new Date().toISOString(),
        };
        await fetch("/api/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(event),
        });
      }
      toast({
        title: "Success!",
        description: `${eventsToGenerate} events have been sent. Try fetching stats now.`,
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Event Generation Failed",
        description: "Could not send events to the API.",
      });
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <div className="space-y-8">
            <Card className="shadow-lg">
                <CardHeader>
                <CardTitle>Analytics Query</CardTitle>
                <CardDescription>
                    Select a site and date to view analytics.
                </CardDescription>
                </CardHeader>
                <CardContent>
                {isClient ? (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="siteId"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Site ID</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., site-abc-123" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Date</FormLabel>
                            <Popover>
                            <PopoverTrigger asChild>
                                <FormControl>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                    "pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                    )}
                                >
                                    {field.value ? (
                                    format(field.value, "PPP")
                                    ) : (
                                    <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                                </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) =>
                                    date > new Date() || date < new Date("1900-01-01")
                                }
                                initialFocus
                                />
                            </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={loading}>
                        {loading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                        <ArrowRight className="mr-2 h-4 w-4" />
                        )}
                        Get Stats
                    </Button>
                    </form>
                </Form>
                ) : (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                    <Skeleton className="h-10 w-full" />
                  </div>
                )}
                </CardContent>
            </Card>

            <Card className="shadow-lg">
                <CardHeader>
                <CardTitle>Test Event Ingestion</CardTitle>
                <CardDescription>
                    Send sample page view events to test the system.
                </CardDescription>
                </CardHeader>
                <CardContent>
                <Button variant="secondary" onClick={handleGenerateEvents} className="w-full">
                    Generate 20 Sample Events
                </Button>
                </CardContent>
            </Card>
        </div>
      </div>

      <div className="lg:col-span-2">
        <Card className="shadow-lg min-h-[500px]">
          <CardHeader>
            <CardTitle>Results</CardTitle>
            <CardDescription>
              {stats
                ? `Showing statistics for ${stats.site_id} on ${format(
                    new Date(stats.date),
                    "PPP"
                  )}.`
                : "Results will be displayed here after you submit a query."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading && <StatsSkeleton />}
            {error && (
              <div className="text-center text-destructive">{error}</div>
            )}
            {!loading && !stats && (
                 <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-12 space-y-4">
                    <BarChart className="h-16 w-16" />
                    <p className="font-medium">No data to display</p>
                    <p className="text-sm">Submit a query or generate some events to get started.</p>
                 </div>
            )}
            {stats && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <StatCard
                    title="Total Page Views"
                    value={stats.total_views}
                    icon={Eye}
                  />
                  <StatCard
                    title="Unique Users"
                    value={stats.unique_users}
                    icon={Users}
                  />
                </div>
                <Card>
                  <CardHeader>
                    <CardTitle>Top Paths</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[70%]">Path</TableHead>
                          <TableHead className="text-right">Views</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {stats.top_paths.length > 0 ? (
                          stats.top_paths.map((p: TopPath) => (
                            <TableRow key={p.path}>
                              <TableCell className="font-medium">
                                {p.path}
                              </TableCell>
                              <TableCell className="text-right">
                                {p.views}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell
                              colSpan={2}
                              className="text-center text-muted-foreground"
                            >
                              No page views recorded for this day.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
