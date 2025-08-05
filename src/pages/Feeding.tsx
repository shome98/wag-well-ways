import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarIcon, Plus, Clock, Coffee, Utensils } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { PetService } from "@/services/petService";
import { Pet, FeedingSchedule } from "@/types/pet";
import { useToast } from "@/hooks/use-toast";

const feedingScheduleSchema = z.object({
  petId: z.string().min(1, "Please select a pet"),
  foodType: z.string().min(1, "Food type is required"),
  amount: z.string().min(1, "Amount is required"),
  time: z.string().min(1, "Time is required"),
  frequency: z.enum(["daily", "weekly", "monthly"]),
  notes: z.string().optional(),
});

type FeedingScheduleFormData = z.infer<typeof feedingScheduleSchema>;

const frequencyColors = {
  daily: "bg-green-100 text-green-800 border-green-200",
  weekly: "bg-blue-100 text-blue-800 border-blue-200",
  monthly: "bg-purple-100 text-purple-800 border-purple-200",
};

export default function Feeding() {
  const { user } = useUser();
  const { toast } = useToast();
  const [pets, setPets] = useState<Pet[]>([]);
  const [feedingSchedules, setFeedingSchedules] = useState<FeedingSchedule[]>([]);
  const [selectedPet, setSelectedPet] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const petService = new PetService();

  const form = useForm<FeedingScheduleFormData>({
    resolver: zodResolver(feedingScheduleSchema),
    defaultValues: {
      frequency: "daily",
    },
  });

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const loadData = async () => {
    if (!user?.id) return;
    
    try {
      const userPets = await petService.getPets(user.id);
      setPets(userPets);
      
      // Load feeding schedules for all pets
      const allSchedules: FeedingSchedule[] = [];
      for (const pet of userPets) {
        const schedules = await petService.getFeedingSchedules(pet.id);
        allSchedules.push(...schedules);
      }
      setFeedingSchedules(allSchedules.sort((a, b) => a.time.localeCompare(b.time)));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load feeding schedules",
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (data: FeedingScheduleFormData) => {
    try {
      await petService.createFeedingSchedule({
        ...(data as Required<typeof data>),
        isActive: true,
      });
      await loadData();
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Feeding schedule added successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add feeding schedule",
        variant: "destructive",
      });
    }
  };

  const toggleSchedule = async (scheduleId: string, isActive: boolean) => {
    try {
      await petService.updateFeedingSchedule(scheduleId, { isActive });
      await loadData();
      toast({
        title: "Success",
        description: `Schedule ${isActive ? "enabled" : "disabled"}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update schedule",
        variant: "destructive",
      });
    }
  };

  const filteredSchedules = selectedPet === "all" 
    ? feedingSchedules 
    : feedingSchedules.filter(schedule => schedule.petId === selectedPet);

  const getPetName = (petId: string) => {
    const pet = pets.find(p => p.id === petId);
    return pet?.name || "Unknown Pet";
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              Feeding Schedules
            </h1>
            <p className="text-muted-foreground">Manage your pets' meal times and portions</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-green-400 to-emerald-400 hover:opacity-90 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Schedule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Feeding Schedule</DialogTitle>
                <DialogDescription>
                  Create a new feeding schedule for your pet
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
                      name="foodType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Food Type</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Dry kibble, Wet food" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 1 cup, 100g" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="time"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="frequency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Frequency</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Special instructions or notes..."
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Add Schedule</Button>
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

        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coffee className="h-5 w-5 text-primary" />
              Feeding Schedules
            </CardTitle>
            <CardDescription>
              Active and inactive feeding schedules for your pets
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredSchedules.length === 0 ? (
              <div className="text-center py-12">
                <Utensils className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No feeding schedules yet</h3>
                <p className="text-muted-foreground mb-4">
                  Set up feeding schedules to keep your pets well-nourished
                </p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Schedule
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Active</TableHead>
                    <TableHead>Pet</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Food Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSchedules.map((schedule) => (
                    <TableRow key={schedule.id} className={!schedule.isActive ? "opacity-60" : ""}>
                      <TableCell>
                        <Switch
                          checked={schedule.isActive}
                          onCheckedChange={(checked) => toggleSchedule(schedule.id, checked)}
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        {getPetName(schedule.petId)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          {formatTime(schedule.time)}
                        </div>
                      </TableCell>
                      <TableCell>{schedule.foodType}</TableCell>
                      <TableCell>{schedule.amount}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={frequencyColors[schedule.frequency]}>
                          {schedule.frequency}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {schedule.notes ? (
                          <span className="text-sm text-muted-foreground">
                            {schedule.notes.length > 30 
                              ? `${schedule.notes.substring(0, 30)}...`
                              : schedule.notes
                            }
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}