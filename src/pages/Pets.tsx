import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PawPrint, Plus, Heart, Calendar, Edit, MoreHorizontal } from "lucide-react";
import { PetService } from "@/services/petService";
import { Pet } from "@/types/pet";
import { useToast } from "@/hooks/use-toast";

const petService = new PetService();

const petSpecies = ["Dog", "Cat", "Bird", "Fish", "Rabbit", "Hamster", "Guinea Pig", "Other"];

export default function Pets() {
  const { user } = useUser();
  const { toast } = useToast();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddingPet, setIsAddingPet] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    species: "",
    breed: "",
    age: "",
    weight: "",
    color: ""
  });

  useEffect(() => {
    loadPets();
  }, [user]);

  const loadPets = async () => {
    if (!user) return;
    
    try {
      const userPets = await petService.getPets(user.id);
      setPets(userPets);
    } catch (error) {
      console.error('Error loading pets:', error);
      toast({
        title: "Error",
        description: "Failed to load pets. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddPet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.name || !formData.species) return;

    setIsAddingPet(true);
    try {
      const petData = {
        name: formData.name,
        species: formData.species,
        breed: formData.breed || undefined,
        age: formData.age ? parseInt(formData.age) : undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        color: formData.color || undefined,
        ownerId: user.id
      };

      await petService.createPet(petData);
      await loadPets();
      
      setFormData({
        name: "",
        species: "",
        breed: "",
        age: "",
        weight: "",
        color: ""
      });

      toast({
        title: "Success!",
        description: `${formData.name} has been added to your pets.`
      });
    } catch (error) {
      console.error('Error adding pet:', error);
      toast({
        title: "Error",
        description: "Failed to add pet. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAddingPet(false);
    }
  };

  const getAgeDisplay = (age?: number) => {
    if (!age) return "Age unknown";
    return age === 1 ? "1 year old" : `${age} years old`;
  };

  const getWeightDisplay = (weight?: number) => {
    if (!weight) return "";
    return `${weight} lbs`;
  };

  if (loading) {
    return (
      <AuthGuard>
        <DashboardLayout>
          <div className="space-y-6">
            <div className="h-8 bg-muted/50 rounded animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-muted/50 rounded-lg animate-pulse" />
              ))}
            </div>
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Pets</h1>
              <p className="text-muted-foreground mt-1">
                Manage your furry, feathered, and finned friends
              </p>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary to-primary-glow hover:shadow-glow transition-all duration-300">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Pet
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add a New Pet</DialogTitle>
                  <DialogDescription>
                    Add your pet's information to start tracking their care.
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleAddPet} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Pet Name*</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g., Buddy"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="species">Species*</Label>
                      <Select 
                        value={formData.species}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, species: value }))}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select species" />
                        </SelectTrigger>
                        <SelectContent>
                          {petSpecies.map((species) => (
                            <SelectItem key={species} value={species}>
                              {species}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="breed">Breed</Label>
                      <Input
                        id="breed"
                        value={formData.breed}
                        onChange={(e) => setFormData(prev => ({ ...prev, breed: e.target.value }))}
                        placeholder="e.g., Golden Retriever"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="age">Age (years)</Label>
                      <Input
                        id="age"
                        type="number"
                        value={formData.age}
                        onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                        placeholder="e.g., 3"
                        min="0"
                        max="50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="weight">Weight (lbs)</Label>
                      <Input
                        id="weight"
                        type="number"
                        value={formData.weight}
                        onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                        placeholder="e.g., 45"
                        min="0"
                        step="0.1"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="color">Color</Label>
                      <Input
                        id="color"
                        value={formData.color}
                        onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                        placeholder="e.g., Golden"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <DialogTrigger asChild>
                      <Button variant="outline" type="button">Cancel</Button>
                    </DialogTrigger>
                    <Button 
                      type="submit" 
                      disabled={isAddingPet || !formData.name || !formData.species}
                      className="bg-gradient-to-r from-primary to-primary-glow"
                    >
                      {isAddingPet ? "Adding..." : "Add Pet"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Pets Grid */}
          {pets.length === 0 ? (
            <Card className="border-border/50 shadow-card">
              <CardContent className="py-16">
                <div className="text-center">
                  <div className="h-20 w-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-accent to-amber-300 flex items-center justify-center">
                    <PawPrint className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No pets added yet</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Start by adding your first pet to track their health, feeding schedule, and more!
                  </p>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-primary to-primary-glow">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Your First Pet
                      </Button>
                    </DialogTrigger>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pets.map((pet) => (
                <Card key={pet.id} className="border-border/50 shadow-card hover:shadow-lg transition-all duration-300 group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-accent to-amber-300 flex items-center justify-center shadow-soft">
                          <PawPrint className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{pet.name}</CardTitle>
                          <CardDescription>{pet.species}</CardDescription>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {pet.breed && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Breed:</span>
                          <span className="font-medium">{pet.breed}</span>
                        </div>
                      )}
                      {pet.age && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Age:</span>
                          <span className="font-medium">{getAgeDisplay(pet.age)}</span>
                        </div>
                      )}
                      {pet.weight && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Weight:</span>
                          <span className="font-medium">{getWeightDisplay(pet.weight)}</span>
                        </div>
                      )}
                      {pet.color && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Color:</span>
                          <span className="font-medium">{pet.color}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Heart className="h-4 w-4 mr-1" />
                        Health
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Calendar className="h-4 w-4 mr-1" />
                        Schedule
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}