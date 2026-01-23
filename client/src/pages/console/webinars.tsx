import { useQuery, useMutation } from "@tanstack/react-query";
import { ConsoleLayout } from "@/components/console-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Video,
  Calendar,
  Loader2
} from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Webinar } from "@shared/schema";

const webinarFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  content: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  duration: z.coerce.number().min(15, "Duration must be at least 15 minutes"),
  isFree: z.boolean(),
  price: z.coerce.number().min(0).optional(),
  meetingUrl: z.string().url().optional().or(z.literal("")),
  meetingPassword: z.string().optional(),
  isVisible: z.boolean(),
  maxAttendees: z.coerce.number().optional(),
});

type WebinarFormData = z.infer<typeof webinarFormSchema>;

function WebinarForm({ 
  webinar, 
  onSuccess 
}: { 
  webinar?: Webinar; 
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const isEditing = !!webinar;

  const form = useForm<WebinarFormData>({
    resolver: zodResolver(webinarFormSchema),
    defaultValues: {
      title: webinar?.title || "",
      description: webinar?.description || "",
      content: webinar?.content || "",
      date: webinar?.date ? format(new Date(webinar.date), "yyyy-MM-dd'T'HH:mm") : "",
      duration: webinar?.duration || 60,
      isFree: webinar?.isFree ?? true,
      price: webinar?.price ? webinar.price / 100 : 0,
      meetingUrl: webinar?.meetingUrl || "",
      meetingPassword: webinar?.meetingPassword || "",
      isVisible: webinar?.isVisible ?? true,
      maxAttendees: webinar?.maxAttendees || undefined,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: WebinarFormData) => {
      const payload = {
        ...data,
        date: new Date(data.date).toISOString(),
        price: data.isFree ? 0 : (data.price || 0) * 100,
      };

      if (isEditing) {
        const response = await apiRequest("PATCH", `/api/admin/webinars/${webinar.id}`, payload);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/admin/webinars", payload);
        return response.json();
      }
    },
    onSuccess: () => {
      toast({
        title: isEditing ? "Webinar Updated" : "Webinar Created",
        description: isEditing 
          ? "The webinar has been updated successfully."
          : "The webinar has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/webinars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/webinars"] });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const watchIsFree = form.watch("isFree");

  const onSubmit = (data: WebinarFormData) => {
    mutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Estate Planning Basics" 
                  {...field} 
                  data-testid="input-webinar-title"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Brief description of the webinar..."
                  rows={3}
                  {...field}
                  data-testid="input-webinar-description"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date & Time</FormLabel>
                <FormControl>
                  <Input 
                    type="datetime-local" 
                    {...field}
                    data-testid="input-webinar-date"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="duration"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Duration (minutes)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min={15}
                    {...field}
                    data-testid="input-webinar-duration"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="isFree"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <FormLabel className="text-base">Free Webinar</FormLabel>
                  <p className="text-sm text-muted-foreground">
                    Make this webinar free for all users
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-is-free"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {!watchIsFree && (
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price ($)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min={0}
                      step={0.01}
                      {...field}
                      data-testid="input-webinar-price"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <FormField
          control={form.control}
          name="meetingUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Meeting URL (Private)</FormLabel>
              <FormControl>
                <Input 
                  placeholder="https://zoom.us/j/..." 
                  {...field}
                  data-testid="input-meeting-url"
                />
              </FormControl>
              <p className="text-xs text-muted-foreground">
                Only visible to registered attendees
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isVisible"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <FormLabel className="text-base">Visible to Public</FormLabel>
                <p className="text-sm text-muted-foreground">
                  Show this webinar on the public listing
                </p>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="switch-is-visible"
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-4">
          <Button 
            type="submit"
            disabled={mutation.isPending}
            data-testid="button-save-webinar"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : isEditing ? (
              "Update Webinar"
            ) : (
              "Create Webinar"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default function AdminWebinars() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWebinar, setEditingWebinar] = useState<Webinar | undefined>();

  const { data: webinars, isLoading } = useQuery<Webinar[]>({
    queryKey: ["/api/admin/webinars"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/webinars/${id}`, undefined);
    },
    onSuccess: () => {
      toast({
        title: "Webinar Deleted",
        description: "The webinar has been deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/webinars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/webinars"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEdit = (webinar: Webinar) => {
    setEditingWebinar(webinar);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingWebinar(undefined);
  };

  return (
    <ConsoleLayout title="Webinars">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold mb-2">Webinar Management</h1>
            <p className="text-muted-foreground">
              Create and manage estate planning webinars.
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="gap-2"
                onClick={() => setEditingWebinar(undefined)}
                data-testid="button-create-webinar"
              >
                <Plus className="h-4 w-4" />
                Create Webinar
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingWebinar ? "Edit Webinar" : "Create New Webinar"}
                </DialogTitle>
              </DialogHeader>
              <WebinarForm 
                webinar={editingWebinar} 
                onSuccess={handleDialogClose} 
              />
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              All Webinars
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : !webinars?.length ? (
              <div className="text-center py-12">
                <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Webinars Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first webinar to start educating users.
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Webinar</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {webinars.map((webinar) => {
                      const isPast = new Date(webinar.date) < new Date();
                      
                      return (
                        <TableRow key={webinar.id} data-testid={`row-webinar-${webinar.id}`}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <Video className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium">{webinar.title}</p>
                                <p className="text-sm text-muted-foreground line-clamp-1">
                                  {webinar.description || "No description"}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              {format(new Date(webinar.date), "MMM d, yyyy h:mm a")}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant="secondary"
                              className={webinar.isFree 
                                ? "bg-accent/10 text-accent border-0" 
                                : "bg-primary/10 text-primary border-0"
                              }
                            >
                              {webinar.isFree ? "Free" : `$${(webinar.price || 0) / 100}`}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={webinar.isVisible ? "default" : "outline"}>
                              {isPast ? "Completed" : webinar.isVisible ? "Visible" : "Hidden"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(webinar)}
                                data-testid={`button-edit-${webinar.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  if (confirm("Are you sure you want to delete this webinar?")) {
                                    deleteMutation.mutate(webinar.id);
                                  }
                                }}
                                data-testid={`button-delete-${webinar.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ConsoleLayout>
  );
}
