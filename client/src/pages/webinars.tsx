import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PublicLayout } from "@/components/public-layout";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { Calendar, Clock, Users, ArrowRight, Video, Search, CalendarDays } from "lucide-react";
import { format } from "date-fns";
import type { Webinar } from "@shared/schema";

function WebinarCard({ webinar }: { webinar: Webinar }) {
  const isPast = new Date(webinar.date) < new Date();
  const formattedDate = format(new Date(webinar.date), "MMMM d, yyyy");
  const formattedTime = format(new Date(webinar.date), "h:mm a");

  return (
    <Card className="hover-elevate overflow-hidden flex flex-col" data-testid={`card-webinar-${webinar.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              {webinar.isFree ? (
                <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0">
                  Free
                </Badge>
              ) : (
                <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0">
                  ${(webinar.price || 0) / 100}
                </Badge>
              )}
              {isPast && (
                <Badge variant="outline" className="text-muted-foreground">
                  Past Event
                </Badge>
              )}
            </div>
            <h3 className="font-semibold text-lg leading-tight line-clamp-2">
              {webinar.title}
            </h3>
          </div>
          <div className="h-12 w-12 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
            <Video className="h-6 w-6 text-amber-500" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1">
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {webinar.description || "Join us for an informative session on estate planning."}
        </p>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{formattedTime} ({webinar.duration} min)</span>
          </div>
          {webinar.maxAttendees && (
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>Limited to {webinar.maxAttendees} attendees</span>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="pt-4">
        <Link href={`/webinars/${webinar.id}`} className="w-full">
          <Button 
            className="w-full gap-2" 
            variant={isPast ? "outline" : "default"}
            disabled={isPast}
            data-testid={`button-view-webinar-${webinar.id}`}
          >
            {isPast ? "Event Ended" : "View Details"}
            {!isPast && <ArrowRight className="h-4 w-4" />}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

function WebinarCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <Skeleton className="h-5 w-16 mb-2" />
            <Skeleton className="h-6 w-full" />
          </div>
          <Skeleton className="h-12 w-12 rounded-lg" />
        </div>
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-3/4 mb-4" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
      </CardContent>
      <CardFooter className="pt-4">
        <Skeleton className="h-9 w-full" />
      </CardFooter>
    </Card>
  );
}

export default function WebinarsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [priceFilter, setPriceFilter] = useState("all");
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");
  const [email, setEmail] = useState("");

  const { data: webinars, isLoading, error } = useQuery<Webinar[]>({
    queryKey: ["/api/webinars"],
  });

  const filteredWebinars = webinars?.filter(w => {
    const matchesSearch = w.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = priceFilter === "all" || 
      (priceFilter === "free" && w.isFree) || 
      (priceFilter === "paid" && !w.isFree);
    return matchesSearch && matchesPrice;
  }) || [];

  const upcomingWebinars = filteredWebinars.filter(w => new Date(w.date) >= new Date());
  const pastWebinars = filteredWebinars.filter(w => new Date(w.date) < new Date());

  const displayedWebinars = activeTab === "upcoming" ? upcomingWebinars : pastWebinars;

  return (
    <PublicLayout>
      {/* Hero Section - Dark Background */}
      <section className="hero-gradient">
        <div className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm mb-6">
              <CalendarDays className="h-4 w-4 text-amber-500" />
              <span className="text-amber-500">Live & On-Demand Sessions</span>
            </div>
            
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-hero">
              Estate Planning Webinars
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl">
              Join our expert-led sessions and learn everything you need to know about protecting 
              your family's future. Free and premium options available.
            </p>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-8 border-b border-border bg-white dark:bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between max-w-6xl mx-auto">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search webinars..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-webinars"
              />
            </div>
            
            <div className="flex items-center gap-4">
              <Select value={priceFilter} onValueChange={setPriceFilter}>
                <SelectTrigger className="w-32" data-testid="select-price-filter">
                  <SelectValue placeholder="All Prices" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Prices</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                <Button 
                  size="sm" 
                  variant={activeTab === "upcoming" ? "default" : "ghost"}
                  onClick={() => setActiveTab("upcoming")}
                  className="gap-1"
                  data-testid="tab-upcoming"
                >
                  Upcoming
                  <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                    {upcomingWebinars.length}
                  </Badge>
                </Button>
                <Button 
                  size="sm" 
                  variant={activeTab === "past" ? "default" : "ghost"}
                  onClick={() => setActiveTab("past")}
                  className="gap-1"
                  data-testid="tab-past"
                >
                  Past
                  <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                    {pastWebinars.length}
                  </Badge>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Webinars Grid */}
      <section className="py-16 bg-white dark:bg-background">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {[...Array(6)].map((_, i) => (
                <WebinarCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Unable to load webinars. Please try again later.</p>
            </div>
          ) : displayedWebinars.length === 0 ? (
            <div className="text-center py-16">
              <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No webinars found</h3>
              <p className="text-muted-foreground">
                {activeTab === "upcoming" 
                  ? "Check back soon for new webinars" 
                  : "No past webinars match your search"}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {displayedWebinars.map((webinar) => (
                <WebinarCard key={webinar.id} webinar={webinar} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <Card className="max-w-xl mx-auto overflow-hidden">
            <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-8 text-center">
              <h2 className="font-serif text-2xl font-bold text-white mb-2">
                Never Miss a Webinar
              </h2>
              <p className="text-gray-400 mb-6 text-sm">
                Get notified when new webinars are scheduled. No spam, just valuable 
                educational content.
              </p>
              <div className="flex gap-2 max-w-sm mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  data-testid="input-newsletter-email"
                />
                <Button data-testid="button-subscribe">
                  Subscribe
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
