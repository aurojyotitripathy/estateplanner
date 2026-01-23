import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { PublicLayout } from "@/components/public-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Mail, 
  ArrowRight,
  Download
} from "lucide-react";
import { format } from "date-fns";
import type { Registration, Webinar } from "@shared/schema";

interface RegistrationWithWebinar extends Registration {
  webinar: Webinar;
}

export default function RegistrationSuccessPage() {
  const params = useParams<{ id: string }>();

  const { data: registration, isLoading, error } = useQuery<RegistrationWithWebinar>({
    queryKey: ["/api/registrations", params.id],
    enabled: !!params.id,
  });

  const handleAddToCalendar = (type: "google" | "ics") => {
    if (!registration?.webinar) return;

    const webinar = registration.webinar;
    const startDate = new Date(webinar.date);
    const endDate = new Date(startDate.getTime() + (webinar.duration || 60) * 60 * 1000);

    const title = encodeURIComponent(webinar.title);
    const details = encodeURIComponent(webinar.description || "Estate Planning Webinar");
    
    if (type === "google") {
      const start = startDate.toISOString().replace(/-|:|\.\d\d\d/g, "");
      const end = endDate.toISOString().replace(/-|:|\.\d\d\d/g, "");
      const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}`;
      window.open(url, "_blank");
    } else {
      const formatDate = (date: Date) => date.toISOString().replace(/-|:|\.\d\d\d/g, "");
      const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
DTSTART:${formatDate(startDate)}
DTEND:${formatDate(endDate)}
SUMMARY:${webinar.title}
DESCRIPTION:${webinar.description || ""}
END:VEVENT
END:VCALENDAR`;
      
      const blob = new Blob([icsContent], { type: "text/calendar" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${webinar.title.replace(/\s+/g, "-")}.ics`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-xl mx-auto">
            <Skeleton className="h-12 w-12 rounded-full mx-auto mb-6" />
            <Skeleton className="h-8 w-64 mx-auto mb-4" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !registration) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-xl mx-auto text-center">
            <h1 className="font-serif text-2xl font-bold mb-4">Registration Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The registration you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/webinars">
              <Button>Browse Webinars</Button>
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const webinar = registration.webinar;
  const formattedDate = format(new Date(webinar.date), "EEEE, MMMM d, yyyy");
  const formattedTime = format(new Date(webinar.date), "h:mm a");

  return (
    <PublicLayout>
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-xl mx-auto text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-6">
            <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>

          <h1 className="font-serif text-3xl font-bold mb-2">
            Registration Confirmed!
          </h1>
          <p className="text-muted-foreground mb-8">
            You're all set for the webinar. We've sent a confirmation email to{" "}
            <span className="font-medium text-foreground">{registration.email}</span>.
          </p>

          <Card className="text-left mb-8">
            <CardContent className="p-6">
              <h2 className="font-semibold text-lg mb-4">{webinar.title}</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>{formattedDate}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{formattedTime} ({webinar.duration} minutes)</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-primary" />
                  <span>Confirmation sent to {registration.email}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <p className="text-sm font-medium mb-3">Add to Calendar</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddToCalendar("google")}
                    data-testid="button-add-google-calendar"
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Google Calendar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddToCalendar("ics")}
                    data-testid="button-download-ics"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download .ics
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/webinars">
              <Button variant="outline" className="gap-2">
                Browse More Webinars
              </Button>
            </Link>
            <Link href="/">
              <Button className="gap-2">
                Back to Home
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
