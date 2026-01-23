import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { PublicLayout } from "@/components/public-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { 
  Calendar, 
  Clock, 
  Users, 
  Video, 
  CheckCircle2,
  ArrowLeft,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Link } from "wouter";
import type { Webinar } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

const registrationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

export default function WebinarDetailPage() {
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();

  const { data: webinar, isLoading, error } = useQuery<Webinar>({
    queryKey: ["/api/webinars", params.id],
    enabled: !!params.id,
  });

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      name: user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : "",
      email: user?.email || "",
      phone: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegistrationFormData) => {
      const response = await apiRequest("POST", "/api/registrations", {
        ...data,
        webinarId: params.id,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast({
          title: "Registration Successful!",
          description: "You have been registered for this webinar. Check your email for confirmation.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/registrations"] });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Unable to complete registration. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegistrationFormData) => {
    registerMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <Skeleton className="h-8 w-48 mb-8" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-40 w-full" />
              </div>
              <div>
                <Skeleton className="h-80 w-full" />
              </div>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !webinar) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="font-serif text-2xl font-bold mb-4">Webinar Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The webinar you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/webinars">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Webinars
              </Button>
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const isPast = new Date(webinar.date) < new Date();
  const formattedDate = format(new Date(webinar.date), "EEEE, MMMM d, yyyy");
  const formattedTime = format(new Date(webinar.date), "h:mm a");

  return (
    <PublicLayout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Link href="/webinars" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
            <ArrowLeft className="h-4 w-4" />
            Back to Webinars
          </Link>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                {webinar.isFree ? (
                  <Badge variant="secondary" className="bg-accent/10 text-accent border-0">
                    Free Webinar
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
                    ${(webinar.price || 0) / 100}
                  </Badge>
                )}
                {isPast && (
                  <Badge variant="outline" className="text-muted-foreground">
                    Past Event
                  </Badge>
                )}
              </div>

              <h1 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                {webinar.title}
              </h1>

              <div className="flex flex-wrap gap-4 mb-8 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>{formattedDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{formattedTime} ({webinar.duration} min)</span>
                </div>
                {webinar.maxAttendees && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span>Limited to {webinar.maxAttendees} attendees</span>
                  </div>
                )}
              </div>

              <div className="prose prose-slate dark:prose-invert max-w-none">
                <h3>About This Webinar</h3>
                <p className="text-muted-foreground">
                  {webinar.description || "Join us for an informative session on estate planning fundamentals."}
                </p>
                
                {webinar.content && (
                  <div dangerouslySetInnerHTML={{ __html: webinar.content }} />
                )}

                <h3>What You'll Learn</h3>
                <ul>
                  <li>Essential estate planning concepts and terminology</li>
                  <li>The difference between wills and trusts</li>
                  <li>How to protect your assets and loved ones</li>
                  <li>Common mistakes to avoid in estate planning</li>
                  <li>Next steps for creating your estate plan</li>
                </ul>
              </div>
            </div>

            {/* Registration Card */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Video className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">
                      {isPast ? "Event Ended" : "Register Now"}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {isPast ? (
                    <div className="text-center py-4">
                      <p className="text-muted-foreground">
                        This webinar has already taken place.
                      </p>
                      <Link href="/webinars">
                        <Button variant="outline" className="mt-4">
                          View Upcoming Webinars
                        </Button>
                      </Link>
                    </div>
                  ) : !isAuthenticated ? (
                    <div className="text-center py-4">
                      <p className="text-muted-foreground mb-4">
                        Please sign in to register for this webinar.
                      </p>
                      <a href="/api/login">
                        <Button className="w-full" data-testid="button-signin-to-register">
                          Sign In to Register
                        </Button>
                      </a>
                      <p className="text-xs text-muted-foreground mt-3">
                        Sign in with Google or email to continue
                      </p>
                    </div>
                  ) : (
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="John Doe" 
                                  {...field} 
                                  data-testid="input-name"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input 
                                  type="email" 
                                  placeholder="john@example.com" 
                                  {...field} 
                                  data-testid="input-email"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone (Optional)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="tel" 
                                  placeholder="(555) 555-5555" 
                                  {...field} 
                                  data-testid="input-phone"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="pt-2">
                          <Button 
                            type="submit" 
                            className="w-full gap-2"
                            disabled={registerMutation.isPending}
                            data-testid="button-register"
                          >
                            {registerMutation.isPending ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Processing...
                              </>
                            ) : webinar.isFree ? (
                              <>
                                <CheckCircle2 className="h-4 w-4" />
                                Register for Free
                              </>
                            ) : (
                              <>
                                Pay ${(webinar.price || 0) / 100} & Register
                              </>
                            )}
                          </Button>
                        </div>

                        {!webinar.isFree && (
                          <p className="text-xs text-center text-muted-foreground">
                            Secure payment powered by Stripe
                          </p>
                        )}
                      </form>
                    </Form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
