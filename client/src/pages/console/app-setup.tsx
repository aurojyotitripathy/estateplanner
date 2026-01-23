import { ConsoleLayout } from "@/components/console-layout";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Loader2,
  Settings2,
  Globe,
  Calendar,
  CreditCard,
  Database,
  Mail,
  CheckCircle,
  XCircle,
  Info,
  Save,
  ExternalLink,
  Clock
} from "lucide-react";
import { SiGoogle, SiStripe } from "react-icons/si";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";

const appSettingsSchema = z.object({
  app_name: z.string().min(1, "App name is required"),
  company_name: z.string().optional(),
  support_email: z.string().email("Valid email required").optional().or(z.literal("")),
  timezone: z.string().min(1, "Timezone is required"),
  date_format: z.string().min(1, "Date format is required"),
  time_format: z.string().optional(),
  google_analytics_id: z.string().optional(),
  contact_phone: z.string().optional(),
  address: z.string().optional(),
  stripe_webhook_url: z.string().optional(),
  stripe_public_key: z.string().optional(),
  smtp_host: z.string().optional(),
  smtp_port: z.string().optional(),
  smtp_from_email: z.string().optional(),
  smtp_from_name: z.string().optional(),
  zoom_api_key: z.string().optional(),
  calendar_integration: z.string().optional(),
});

type AppSettingsFormData = z.infer<typeof appSettingsSchema>;

const timezones = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Phoenix", label: "Arizona (MST)" },
  { value: "America/Anchorage", label: "Alaska (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii (HST)" },
  { value: "UTC", label: "UTC" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Asia/Singapore", label: "Singapore (SGT)" },
  { value: "Australia/Sydney", label: "Sydney (AEST)" },
];

const dateFormats = [
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (12/31/2024)" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (31/12/2024)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (2024-12-31)" },
  { value: "MMMM D, YYYY", label: "MMMM D, YYYY (December 31, 2024)" },
  { value: "D MMMM YYYY", label: "D MMMM YYYY (31 December 2024)" },
];

const timeFormats = [
  { value: "12h", label: "12-hour (3:30 PM)" },
  { value: "24h", label: "24-hour (15:30)" },
];

export default function AdminAppSetup() {
  const { toast } = useToast();

  const { data: appSettingsData, isLoading: settingsLoading } = useQuery<{ settings: Record<string, string | null> }>({
    queryKey: ["/api/admin/settings"],
  });

  const { data: integrationStatus, isLoading: statusLoading } = useQuery<{ stripe: boolean; google: boolean; database: boolean }>({
    queryKey: ["/api/admin/integrations-status"],
  });

  const form = useForm<AppSettingsFormData>({
    resolver: zodResolver(appSettingsSchema),
    defaultValues: {
      app_name: "EstatePlan Pro",
      company_name: "",
      support_email: "",
      timezone: "America/New_York",
      date_format: "MM/DD/YYYY",
      time_format: "12h",
      google_analytics_id: "",
      contact_phone: "",
      address: "",
      stripe_webhook_url: "",
      stripe_public_key: "",
      smtp_host: "",
      smtp_port: "",
      smtp_from_email: "",
      smtp_from_name: "",
      zoom_api_key: "",
      calendar_integration: "none",
    },
  });

  useEffect(() => {
    if (appSettingsData?.settings) {
      const s = appSettingsData.settings;
      form.reset({
        app_name: s.app_name || "EstatePlan Pro",
        company_name: s.company_name || "",
        support_email: s.support_email || "",
        timezone: s.timezone || "America/New_York",
        date_format: s.date_format || "MM/DD/YYYY",
        time_format: s.time_format || "12h",
        google_analytics_id: s.google_analytics_id || "",
        contact_phone: s.contact_phone || "",
        address: s.address || "",
        stripe_webhook_url: s.stripe_webhook_url || "",
        stripe_public_key: s.stripe_public_key || "",
        smtp_host: s.smtp_host || "",
        smtp_port: s.smtp_port || "",
        smtp_from_email: s.smtp_from_email || "",
        smtp_from_name: s.smtp_from_name || "",
        zoom_api_key: s.zoom_api_key || "",
        calendar_integration: s.calendar_integration || "none",
      });
    }
  }, [appSettingsData, form]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: AppSettingsFormData) => {
      const response = await apiRequest("PATCH", "/api/admin/settings", { settings: data });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Settings Saved",
        description: "Application settings have been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message || "Unable to save settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AppSettingsFormData) => {
    updateSettingsMutation.mutate(data);
  };

  if (settingsLoading || statusLoading) {
    return (
      <ConsoleLayout title="App Setup">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </ConsoleLayout>
    );
  }

  return (
    <ConsoleLayout title="App Setup">
      <div className="max-w-4xl">
        <div className="mb-6">
          <h2 className="text-2xl font-bold">Application Setup</h2>
          <p className="text-muted-foreground">
            Configure application settings, integrations, and developer options.
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Integration Status
            </CardTitle>
            <CardDescription>
              Status of configured external services and integrations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <SiStripe className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Stripe</p>
                    <p className="text-xs text-muted-foreground">Payments</p>
                  </div>
                </div>
                {integrationStatus?.stripe ? (
                  <Badge variant="default" className="gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Connected
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="gap-1">
                    <XCircle className="h-3 w-3" />
                    Not Set
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <SiGoogle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Google</p>
                    <p className="text-xs text-muted-foreground">OAuth</p>
                  </div>
                </div>
                {integrationStatus?.google ? (
                  <Badge variant="default" className="gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Connected
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="gap-1">
                    <XCircle className="h-3 w-3" />
                    Not Set
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Database className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">PostgreSQL</p>
                    <p className="text-xs text-muted-foreground">Database</p>
                  </div>
                </div>
                {integrationStatus?.database ? (
                  <Badge variant="default" className="gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Connected
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="gap-1">
                    <XCircle className="h-3 w-3" />
                    Not Set
                  </Badge>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-lg bg-muted/50 p-4">
              <div className="flex gap-2">
                <Info className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">API Keys & Secrets</p>
                  <p>
                    Sensitive API keys (Stripe Secret Key, Google Client Secret) are stored securely as environment secrets.
                    To update these keys, use the Secrets panel in Replit or set them via environment variables.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Integration Configuration
                </CardTitle>
                <CardDescription>
                  Configure integration settings and public keys.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <SiStripe className="h-4 w-4" />
                    Stripe Configuration
                  </h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="stripe_public_key"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Stripe Publishable Key</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="pk_live_..." 
                              {...field} 
                              data-testid="input-stripe-public-key"
                            />
                          </FormControl>
                          <FormDescription>
                            Your Stripe publishable key (starts with pk_)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="stripe_webhook_url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Webhook Endpoint URL</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="https://your-domain.com/api/webhooks/stripe" 
                              {...field} 
                              data-testid="input-stripe-webhook-url"
                            />
                          </FormControl>
                          <FormDescription>
                            URL where Stripe sends webhook events
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email Configuration (SMTP)
                  </h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="smtp_host"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SMTP Host</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="smtp.sendgrid.net" 
                              {...field} 
                              data-testid="input-smtp-host"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="smtp_port"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SMTP Port</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="587" 
                              {...field} 
                              data-testid="input-smtp-port"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="smtp_from_email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>From Email Address</FormLabel>
                          <FormControl>
                            <Input 
                              type="email"
                              placeholder="noreply@yourdomain.com" 
                              {...field} 
                              data-testid="input-smtp-from-email"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="smtp_from_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>From Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="EstatePlan Pro" 
                              {...field} 
                              data-testid="input-smtp-from-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <ExternalLink className="h-4 w-4" />
                    Additional Integrations
                  </h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="zoom_api_key"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Zoom API Key</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Your Zoom API Key" 
                              {...field} 
                              data-testid="input-zoom-api-key"
                            />
                          </FormControl>
                          <FormDescription>
                            For automatic webinar room creation
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="calendar_integration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Calendar Integration</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-calendar-integration">
                                <SelectValue placeholder="Select calendar provider" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">None</SelectItem>
                              <SelectItem value="google">Google Calendar</SelectItem>
                              <SelectItem value="outlook">Microsoft Outlook</SelectItem>
                              <SelectItem value="ical">iCal Download</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Default calendar for event invites
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="google_analytics_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Google Analytics ID</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="G-XXXXXXXXXX" 
                              {...field} 
                              data-testid="input-google-analytics-id"
                            />
                          </FormControl>
                          <FormDescription>
                            For tracking website analytics
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings2 className="h-5 w-5" />
                  General Settings
                </CardTitle>
                <CardDescription>
                  Basic application information and branding.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="app_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="EstatePlan Pro" 
                            {...field} 
                            data-testid="input-app-name"
                          />
                        </FormControl>
                        <FormDescription>
                          Display name shown in the browser and emails.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="company_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Your Company LLC" 
                            {...field} 
                            data-testid="input-company-name"
                          />
                        </FormControl>
                        <FormDescription>
                          Legal company name for invoices and footer.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="support_email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Support Email
                        </FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder="support@example.com" 
                            {...field} 
                            data-testid="input-support-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contact_phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Phone</FormLabel>
                        <FormControl>
                          <Input 
                            type="tel"
                            placeholder="(555) 555-5555" 
                            {...field} 
                            data-testid="input-contact-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Address</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="123 Main St, City, State 12345" 
                          {...field} 
                          data-testid="input-address"
                        />
                      </FormControl>
                      <FormDescription>
                        Displayed in the footer and legal documents.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Regional Settings
                </CardTitle>
                <CardDescription>
                  Configure timezone and display formats.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="timezone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Default Timezone
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-timezone">
                            <SelectValue placeholder="Select timezone" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {timezones.map(tz => (
                            <SelectItem key={tz.value} value={tz.value}>
                              {tz.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Used for displaying webinar times and scheduling.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="date_format"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          Date Format
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-date-format">
                              <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {dateFormats.map(df => (
                              <SelectItem key={df.value} value={df.value}>
                                {df.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="time_format"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time Format</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-time-format">
                              <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {timeFormats.map(tf => (
                              <SelectItem key={tf.value} value={tf.value}>
                                {tf.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Developer Settings
                </CardTitle>
                <CardDescription>
                  Optional developer and analytics configurations.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="google_analytics_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Google Analytics ID</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="G-XXXXXXXXXX" 
                          {...field} 
                          data-testid="input-google-analytics"
                        />
                      </FormControl>
                      <FormDescription>
                        Optional. Enter your Google Analytics 4 measurement ID for tracking.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator />

                <div className="rounded-lg bg-muted/50 p-4">
                  <div className="flex gap-2">
                    <Info className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-muted-foreground">
                      <p className="font-medium text-foreground mb-1">Environment Variables</p>
                      <p className="mb-2">
                        The following secrets must be configured in the Secrets panel or as environment variables:
                      </p>
                      <ul className="list-disc list-inside space-y-1">
                        <li><code className="text-xs bg-muted px-1 rounded">STRIPE_SECRET_KEY</code> - Stripe API secret key</li>
                        <li><code className="text-xs bg-muted px-1 rounded">STRIPE_PUBLISHABLE_KEY</code> - Stripe publishable key</li>
                        <li><code className="text-xs bg-muted px-1 rounded">STRIPE_WEBHOOK_SECRET</code> - Stripe webhook signing secret</li>
                        <li><code className="text-xs bg-muted px-1 rounded">DATABASE_URL</code> - PostgreSQL connection string</li>
                        <li><code className="text-xs bg-muted px-1 rounded">SESSION_SECRET</code> - Session encryption key</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Button 
                type="button"
                variant="outline"
                onClick={() => form.reset()}
                data-testid="button-reset-settings"
              >
                Reset
              </Button>
              <Button 
                type="submit"
                disabled={updateSettingsMutation.isPending}
                data-testid="button-save-app-settings"
              >
                {updateSettingsMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </ConsoleLayout>
  );
}
