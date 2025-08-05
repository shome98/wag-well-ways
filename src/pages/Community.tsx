import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Users, 
  Plus, 
  Heart, 
  MessageCircle, 
  Calendar as CalendarIcon, 
  MapPin, 
  Clock,
  Lightbulb,
  HelpCircle,
  Star,
  Coffee
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { CommunityService } from "@/services/communityService";
import { PetService } from "@/services/petService";
import { Pet, CommunityPost, PlayDate } from "@/types/pet";
import { useToast } from "@/hooks/use-toast";

const postSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  category: z.enum(["tip", "experience", "question", "playdate", "other"]),
  tags: z.string().optional(),
});

const playdateSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  date: z.date({ required_error: "Date is required" }),
  maxPets: z.string().optional(),
});

type PostFormData = z.infer<typeof postSchema>;
type PlaydateFormData = z.infer<typeof playdateSchema>;

const categoryIcons = {
  tip: Lightbulb,
  experience: Star,
  question: HelpCircle,
  playdate: Users,
  other: MessageCircle,
};

const categoryColors = {
  tip: "bg-yellow-100 text-yellow-800 border-yellow-200",
  experience: "bg-blue-100 text-blue-800 border-blue-200",
  question: "bg-green-100 text-green-800 border-green-200",
  playdate: "bg-purple-100 text-purple-800 border-purple-200",
  other: "bg-gray-100 text-gray-800 border-gray-200",
};

export default function Community() {
  const { user } = useUser();
  const { toast } = useToast();
  const [pets, setPets] = useState<Pet[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [playdates, setPlaydates] = useState<PlayDate[]>([]);
  const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
  const [isPlaydateDialogOpen, setIsPlaydateDialogOpen] = useState(false);
  const communityService = new CommunityService();
  const petService = new PetService();

  const postForm = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      category: "other",
    },
  });

  const playdateForm = useForm<PlaydateFormData>({
    resolver: zodResolver(playdateSchema),
  });

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const loadData = async () => {
    if (!user?.id) return;
    
    try {
      const [userPets, communityPosts, upcomingPlaydates] = await Promise.all([
        petService.getPets(user.id),
        communityService.getPosts(),
        communityService.getUpcomingPlayDates(),
      ]);
      
      setPets(userPets);
      setPosts(communityPosts);
      setPlaydates(upcomingPlaydates);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load community data",
        variant: "destructive",
      });
    }
  };

  const onSubmitPost = async (data: PostFormData) => {
    if (!user?.id || !user?.fullName) return;
    
    try {
      const tags = data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [];
      
      await communityService.createPost({
        ...(data as Required<typeof data>),
        tags,
        authorId: user.id,
        authorName: user.fullName,
      });
      
      await loadData();
      setIsPostDialogOpen(false);
      postForm.reset();
      toast({
        title: "Success",
        description: "Post created successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create post",
        variant: "destructive",
      });
    }
  };

  const onSubmitPlaydate = async (data: PlaydateFormData) => {
    if (!user?.id) return;
    
    try {
      await communityService.createPlayDate({
        ...(data as Required<typeof data>),
        maxPets: data.maxPets ? parseInt(data.maxPets) : undefined,
        organizerId: user.id,
        status: "upcoming",
      });
      
      await loadData();
      setIsPlaydateDialogOpen(false);
      playdateForm.reset();
      toast({
        title: "Success",
        description: "Playdate created successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create playdate",
        variant: "destructive",
      });
    }
  };

  const likePost = async (postId: string) => {
    try {
      await communityService.likePost(postId);
      await loadData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to like post",
        variant: "destructive",
      });
    }
  };

  const joinPlaydate = async (playdateId: string) => {
    if (!pets.length) {
      toast({
        title: "No pets",
        description: "You need to add a pet first to join playdates",
        variant: "destructive",
      });
      return;
    }
    
    try {
      // Join with the first pet for simplicity
      await communityService.joinPlayDate(playdateId, pets[0].id);
      await loadData();
      toast({
        title: "Success",
        description: "Joined playdate successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to join playdate",
        variant: "destructive",
      });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              Community
            </h1>
            <p className="text-muted-foreground">Connect with other pet owners and share experiences</p>
          </div>
          
          <div className="flex gap-2">
            <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-primary/20">
                  <Plus className="h-4 w-4 mr-2" />
                  New Post
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Post</DialogTitle>
                  <DialogDescription>
                    Share your thoughts, tips, or questions with the community
                  </DialogDescription>
                </DialogHeader>
                
                <Form {...postForm}>
                  <form onSubmit={postForm.handleSubmit(onSubmitPost)} className="space-y-4">
                    <FormField
                      control={postForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="tip">Tip</SelectItem>
                              <SelectItem value="experience">Experience</SelectItem>
                              <SelectItem value="question">Question</SelectItem>
                              <SelectItem value="playdate">Playdate</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={postForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input placeholder="What's on your mind?" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={postForm.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Content</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Share your thoughts..."
                              rows={4}
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={postForm.control}
                      name="tags"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tags (comma-separated)</FormLabel>
                          <FormControl>
                            <Input placeholder="training, health, tips" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex justify-end gap-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsPostDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Create Post</Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            
            <Dialog open={isPlaydateDialogOpen} onOpenChange={setIsPlaydateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-400 to-violet-400 hover:opacity-90 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  New Playdate
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Organize a Playdate</DialogTitle>
                  <DialogDescription>
                    Set up a fun meetup for pets and their owners
                  </DialogDescription>
                </DialogHeader>
                
                <Form {...playdateForm}>
                  <form onSubmit={playdateForm.handleSubmit(onSubmitPlaydate)} className="space-y-4">
                    <FormField
                      control={playdateForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input placeholder="Dog park meetup" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={playdateForm.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input placeholder="Central Park, NYC" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={playdateForm.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Date & Time</FormLabel>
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
                      
                      <FormField
                        control={playdateForm.control}
                        name="maxPets"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Max Pets (Optional)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={playdateForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe the playdate..."
                              rows={3}
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex justify-end gap-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsPlaydateDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Create Playdate</Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs defaultValue="posts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="posts">Community Posts</TabsTrigger>
            <TabsTrigger value="playdates">Playdates</TabsTrigger>
          </TabsList>
          
          <TabsContent value="posts" className="space-y-4">
            {posts.length === 0 ? (
              <Card className="shadow-card border-border/50">
                <CardContent className="text-center py-12">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Be the first to share something with the community
                  </p>
                  <Button onClick={() => setIsPostDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Post
                  </Button>
                </CardContent>
              </Card>
            ) : (
              posts.map((post) => {
                const CategoryIcon = categoryIcons[post.category];
                return (
                  <Card key={post.id} className="shadow-card border-border/50">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src="" />
                            <AvatarFallback>
                              {post.authorName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold">{post.authorName}</p>
                              <Badge variant="outline" className={categoryColors[post.category]}>
                                <CategoryIcon className="h-3 w-3 mr-1" />
                                {post.category}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <CardTitle className="text-lg">{post.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">{post.content}</p>
                      
                      {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {post.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => likePost(post.id)}
                          className="text-muted-foreground hover:text-red-500"
                        >
                          <Heart className="h-4 w-4 mr-1" />
                          {post.likes}
                        </Button>
                        <Button variant="ghost" size="sm" className="text-muted-foreground">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Reply
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>
          
          <TabsContent value="playdates" className="space-y-4">
            {playdates.length === 0 ? (
              <Card className="shadow-card border-border/50">
                <CardContent className="text-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No playdates scheduled</h3>
                  <p className="text-muted-foreground mb-4">
                    Organize the first playdate for pets in your area
                  </p>
                  <Button onClick={() => setIsPlaydateDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Organize Playdate
                  </Button>
                </CardContent>
              </Card>
            ) : (
              playdates.map((playdate) => (
                <Card key={playdate.id} className="shadow-card border-border/50">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{playdate.title}</CardTitle>
                        <CardDescription className="flex items-center gap-4 mt-2">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {playdate.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="h-4 w-4" />
                            {format(new Date(playdate.date), "MMM dd, yyyy")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {playdate.joinedPets.length}
                            {playdate.maxPets && ` / ${playdate.maxPets}`} pets
                          </span>
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {playdate.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {playdate.description && (
                      <p className="text-muted-foreground mb-4">{playdate.description}</p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        Organized {formatDistanceToNow(new Date(playdate.createdAt), { addSuffix: true })}
                      </div>
                      
                      <Button
                        onClick={() => joinPlaydate(playdate.id)}
                        disabled={playdate.maxPets ? playdate.joinedPets.length >= playdate.maxPets : false}
                        className="bg-gradient-to-r from-purple-400 to-violet-400 hover:opacity-90 text-white"
                      >
                        <Users className="h-4 w-4 mr-2" />
                        Join Playdate
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}