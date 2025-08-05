import { useUser } from "@clerk/clerk-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PawPrint, Heart, Calendar, Bell, Plus, TrendingUp } from "lucide-react";
import { useState, useEffect } from "react";
import { PetService } from "@/services/petService";
import { CommunityService } from "@/services/communityService";
import { Pet, Reminder, CommunityPost } from "@/types/pet";

const petService = new PetService();
const communityService = new CommunityService();

const Index = () => {
  const { user } = useUser();
  const [pets, setPets] = useState<Pet[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
  const [recentPosts, setRecentPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!user) return;
      
      try {
        const [userPets, reminders, posts] = await Promise.all([
          petService.getPets(user.id),
          petService.getUpcomingReminders(7),
          communityService.getPosts()
        ]);
        
        setPets(userPets);
        setUpcomingReminders(reminders);
        setRecentPosts(posts.slice(0, 3));
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user]);

  const stats = [
    {
      title: "My Pets",
      value: pets.length,
      icon: PawPrint,
      gradient: "from-accent to-amber-300",
      description: "Furry friends"
    },
    {
      title: "Health Records",
      value: "All Good",
      icon: Heart,
      gradient: "from-red-400 to-pink-400",
      description: "Recent checkups"
    },
    {
      title: "Upcoming",
      value: upcomingReminders.length,
      icon: Bell,
      gradient: "from-blue-400 to-cyan-400",
      description: "Reminders"
    },
    {
      title: "Community",
      value: "Active",
      icon: TrendingUp,
      gradient: "from-green-400 to-emerald-400",
      description: "Engagement"
    }
  ];

  return (
    <AuthGuard>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Welcome Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Welcome back, {user?.firstName || 'Pet Parent'}! 🐾
              </h1>
              <p className="text-muted-foreground mt-1">
                Here's what's happening with your pets today
              </p>
            </div>
            <Button className="bg-gradient-to-r from-primary to-primary-glow hover:shadow-glow transition-all duration-300">
              <Plus className="h-4 w-4 mr-2" />
              Add Pet
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <Card key={index} className="border-border/50 shadow-card hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.description}</p>
                    </div>
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-soft`}>
                      <stat.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Pets */}
            <Card className="border-border/50 shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-semibold">My Pets</CardTitle>
                <Button variant="ghost" size="sm">View All</Button>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />
                    ))}
                  </div>
                ) : pets.length > 0 ? (
                  <div className="space-y-3">
                    {pets.slice(0, 3).map((pet) => (
                      <div key={pet.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-accent to-amber-300 flex items-center justify-center">
                          <PawPrint className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{pet.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {pet.species} • {pet.breed && `${pet.breed} • `}
                            {pet.age && `${pet.age} years old`}
                          </p>
                        </div>
                        <Badge variant="secondary">Active</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <PawPrint className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">No pets added yet</p>
                    <Button variant="outline">Add Your First Pet</Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Reminders */}
            <Card className="border-border/50 shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-semibold">Upcoming Reminders</CardTitle>
                <Button variant="ghost" size="sm">View All</Button>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />
                    ))}
                  </div>
                ) : upcomingReminders.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingReminders.slice(0, 3).map((reminder) => (
                      <div key={reminder.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center">
                          <Bell className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{reminder.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            Due: {new Date(reminder.dueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={reminder.type === 'vet' ? 'destructive' : 'default'}>
                          {reminder.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">No upcoming reminders</p>
                    <Button variant="outline">Set Reminder</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Community Activity */}
          <Card className="border-border/50 shadow-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Community Activity</CardTitle>
              <CardDescription>Recent posts from the pet community</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="h-20 bg-muted/50 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : recentPosts.length > 0 ? (
                <div className="space-y-4">
                  {recentPosts.map((post) => (
                    <div key={post.id} className="p-4 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-foreground">{post.title}</h3>
                        <Badge variant="outline">{post.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                        {post.content}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>By {post.authorName}</span>
                        <span>•</span>
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{post.likes} likes</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No community posts yet. Be the first to share!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
};

export default Index;
