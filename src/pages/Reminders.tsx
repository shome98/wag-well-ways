import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { 
  Bell, 
  Plus, 
  Calendar as CalendarIcon, 
  Stethoscope,
  Utensils,
  Scissors,
  Pill,
  Activity,
  Clock,
  CheckCircle2
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, isToday, isTomorrow, isThisWeek, isPast } from "date-fns";
import { cn } from "@/lib/utils";
import { PetService } from "@/services/petService";
import { Pet, Reminder } from "@/types/pet";
import { useToast } from "@/hooks/use-toast";

const reminderSchema = z.object({
  petId: z.string().min(1, "Please select a pet"),
  type: z.enum(["vet", "feeding", "grooming", "medication", "activity", "other"]),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  dueDate: z.date({ required_error: "Due date is required" }),
  isRecurring: z.boolean().default(false),
  recurringPattern: z.enum(["daily", "weekly", "monthly", "yearly"]).optional(),
});

type ReminderFormData = z.infer<typeof reminderSchema>;

const typeIcons = {
  vet: Stethoscope,
  feeding: Utensils,
  grooming: Scissors,
  medication: Pill,
  activity: Activity,
  other: Bell,
};

const typeColors = {
  vet: "bg-red-100 text-red-800 border-red-200",
  feeding: "bg-green-100 text-green-800 border-green-200",
  grooming: "bg-blue-100 text-blue-800 border-blue-200",
  medication: "bg-purple-100 text-purple-800 border-purple-200",
  activity: "bg-yellow-100 text-yellow-800 border-yellow-200",
  other: "bg-gray-100 text-gray-800 border-gray-200",
};

export default function Reminders() {
  const { user } = useUser();
  const { toast } = useToast();
  const [pets, setPets] = useState<Pet[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [selectedPet, setSelectedPet] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const petService = new PetService();

  const form = useForm<ReminderFormData>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      type: "vet",
      isRecurring: false,
    },
  });

  const isRecurring = form.watch("isRecurring");

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const loadData = async () => {
    if (!user?.id) return;
    
    try {
      const userPets = await petService.getPets(user.id);
      setPets(userPets);
      
      // Load reminders for all pets
      const allReminders: Reminder[] = [];
      for (const pet of userPets) {
        const petReminders = await petService.getReminders(pet.id);
        allReminders.push(...petReminders);
      }
      setReminders(allReminders.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load reminders",
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (data: ReminderFormData) => {
    try {
      await petService.createReminder({
        ...(data as Required<typeof data>),
        isCompleted: false,
      });
      await loadData();
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Reminder created successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create reminder",
        variant: "destructive",
      });
    }
  };

  const toggleComplete = async (reminderId: string, isCompleted: boolean) => {
    try {
      await petService.updateReminder(reminderId, { isCompleted });
      await loadData();
      toast({
        title: "Success",
        description: `Reminder ${isCompleted ? "completed" : "reopened"}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update reminder",
        variant: "destructive",
      });
    }
  };

  const filteredReminders = selectedPet === "all" 
    ? reminders 
    : reminders.filter(reminder => reminder.petId === selectedPet);

  const getPetName = (petId: string) => {
    const pet = pets.find(p => p.id === petId);
    return pet?.name || "Unknown Pet";
  };

  const getDateBadge = (date: Date) => {
    if (isPast(date) && !isToday(date)) {
      return <Badge variant="destructive">Overdue</Badge>;
    }
    if (isToday(date)) {
      return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Today</Badge>;
    }
    if (isTomorrow(date)) {
      return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Tomorrow</Badge>;
    }
    if (isThisWeek(date)) {
      return <Badge variant="secondary">This Week</Badge>;
    }
    return <Badge variant="outline">Upcoming</Badge>;
  };

  const upcomingReminders = filteredReminders.filter(r => !r.isCompleted && !isPast(new Date(r.dueDate)));
  const overdueReminders = filteredReminders.filter(r => !r.isCompleted && isPast(new Date(r.dueDate)) && !isToday(new Date(r.dueDate)));
  const completedReminders = filteredReminders.filter(r => r.isCompleted);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              Reminders
            </h1>
            <p className="text-muted-foreground">Stay on top of your pet care tasks</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-400 to-cyan-400 hover:opacity-90 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Reminder
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Reminder</DialogTitle>
                <DialogDescription>
                  Set up a reminder for your pet care tasks
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="petId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pet</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a pet" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {pets.map((pet) => (
                              <SelectItem key={pet.id} value={pet.id}>
                                {pet.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="vet">Vet Appointment</SelectItem>
                              <SelectItem value="feeding">Feeding</SelectItem>
                              <SelectItem value="grooming">Grooming</SelectItem>
                              <SelectItem value="medication">Medication</SelectItem>
                              <SelectItem value="activity">Activity</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="dueDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Due Date</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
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
                                disabled={(date) => date < new Date()}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Vet checkup, Give medication" {...field} />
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
                            placeholder="Additional details about the task..."
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="isRecurring"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Recurring Reminder</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Set this reminder to repeat automatically
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  {isRecurring && (
                    <FormField
                      control={form.control}
                      name="recurringPattern"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Repeat Pattern</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select frequency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                              <SelectItem value="yearly">Yearly</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Create Reminder</Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-4">
          <Select value={selectedPet} onValueChange={setSelectedPet}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Pets</SelectItem>
              {pets.map((pet) => (
                <SelectItem key={pet.id} value={pet.id}>
                  {pet.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upcoming" className="relative">
              Upcoming
              {upcomingReminders.length > 0 && (
                <Badge className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                  {upcomingReminders.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="overdue" className="relative">
              Overdue
              {overdueReminders.length > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                  {overdueReminders.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
          
          <TabsContent value="upcoming" className="space-y-4">
            {upcomingReminders.length === 0 ? (
              <Card className="shadow-card border-border/50">
                <CardContent className="text-center py-12">
                  <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No upcoming reminders</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first reminder to stay on top of pet care
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Reminder
                  </Button>
                </CardContent>
              </Card>
            ) : (
              upcomingReminders.map((reminder) => {
                const TypeIcon = typeIcons[reminder.type];
                return (
                  <Card key={reminder.id} className="shadow-card border-border/50">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <Checkbox
                            checked={reminder.isCompleted}
                            onCheckedChange={(checked) => toggleComplete(reminder.id, !!checked)}
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className={typeColors[reminder.type]}>
                                <TypeIcon className="h-3 w-3 mr-1" />
                                {reminder.type}
                              </Badge>
                              {getDateBadge(new Date(reminder.dueDate))}
                              {reminder.isRecurring && (
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {reminder.recurringPattern}
                                </Badge>
                              )}
                            </div>
                            <h3 className="font-semibold text-lg">{reminder.title}</h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {getPetName(reminder.petId)} • Due {format(new Date(reminder.dueDate), "MMM dd, yyyy")}
                            </p>
                            {reminder.description && (
                              <p className="text-muted-foreground">{reminder.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>
          
          <TabsContent value="overdue" className="space-y-4">
            {overdueReminders.length === 0 ? (
              <Card className="shadow-card border-border/50">
                <CardContent className="text-center py-12">
                  <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No overdue reminders</h3>
                  <p className="text-muted-foreground">Great job staying on top of your pet care!</p>
                </CardContent>
              </Card>
            ) : (
              overdueReminders.map((reminder) => {
                const TypeIcon = typeIcons[reminder.type];
                return (
                  <Card key={reminder.id} className="shadow-card border-border/50 border-destructive/20">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <Checkbox
                            checked={reminder.isCompleted}
                            onCheckedChange={(checked) => toggleComplete(reminder.id, !!checked)}
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className={typeColors[reminder.type]}>
                                <TypeIcon className="h-3 w-3 mr-1" />
                                {reminder.type}
                              </Badge>
                              <Badge variant="destructive">Overdue</Badge>
                              {reminder.isRecurring && (
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {reminder.recurringPattern}
                                </Badge>
                              )}
                            </div>
                            <h3 className="font-semibold text-lg">{reminder.title}</h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {getPetName(reminder.petId)} • Was due {format(new Date(reminder.dueDate), "MMM dd, yyyy")}
                            </p>
                            {reminder.description && (
                              <p className="text-muted-foreground">{reminder.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>
          
          <TabsContent value="completed" className="space-y-4">
            {completedReminders.length === 0 ? (
              <Card className="shadow-card border-border/50">
                <CardContent className="text-center py-12">
                  <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No completed reminders yet</h3>
                  <p className="text-muted-foreground">
                    Completed reminders will appear here
                  </p>
                </CardContent>
              </Card>
            ) : (
              completedReminders.map((reminder) => {
                const TypeIcon = typeIcons[reminder.type];
                return (
                  <Card key={reminder.id} className="shadow-card border-border/50 opacity-75">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <Checkbox
                            checked={reminder.isCompleted}
                            onCheckedChange={(checked) => toggleComplete(reminder.id, !!checked)}
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className={typeColors[reminder.type]}>
                                <TypeIcon className="h-3 w-3 mr-1" />
                                {reminder.type}
                              </Badge>
                              <Badge className="bg-green-100 text-green-800 border-green-200">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Completed
                              </Badge>
                            </div>
                            <h3 className="font-semibold text-lg line-through">{reminder.title}</h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {getPetName(reminder.petId)} • Due {format(new Date(reminder.dueDate), "MMM dd, yyyy")}
                            </p>
                            {reminder.description && (
                              <p className="text-muted-foreground">{reminder.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}