import { SignedIn, SignedOut, SignInButton, SignUpButton } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, PawPrint, Users, Calendar } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
}

const features = [
  {
    icon: PawPrint,
    title: "Pet Profiles",
    description: "Create detailed profiles for all your furry friends with photos and health info."
  },
  {
    icon: Heart,
    title: "Health Tracking",
    description: "Keep track of vet appointments, vaccinations, and medical records."
  },
  {
    icon: Calendar,
    title: "Smart Reminders",
    description: "Never miss feeding times, medications, or important appointments."
  },
  {
    icon: Users,
    title: "Pet Community",
    description: "Connect with other pet owners, share tips, and organize playdates."
  }
];

export function AuthGuard({ children }: AuthGuardProps) {
  return (
    <>
      <SignedIn>
        {children}
      </SignedIn>
      
      <SignedOut>
        <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-accent/20 flex items-center justify-center p-4">
          <div className="w-full max-w-6xl">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-3 mb-6">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shadow-glow">
                  <PawPrint className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                    PawPal
                  </h1>
                  <p className="text-muted-foreground">Your Complete Pet Care Platform</p>
                </div>
              </div>
              
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                Manage your pets' health, feeding schedules, and connect with a community of pet lovers.
                Everything you need to keep your furry friends happy and healthy.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">
              {/* Features */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-foreground mb-6">
                  Why Pet Owners Love PawPal
                </h2>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  {features.map((feature, index) => (
                    <Card key={index} className="border-border/50 shadow-card">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                            <feature.icon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-sm mb-1">{feature.title}</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {feature.description}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Auth Card */}
              <div className="flex justify-center">
                <Card className="w-full max-w-md shadow-card border-border/50">
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Get Started</CardTitle>
                    <CardDescription>
                      Join thousands of pet owners who trust PawPal for their pet care needs.
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <SignUpButton mode="modal">
                      <Button 
                        size="lg" 
                        className="w-full bg-gradient-to-r from-primary to-primary-glow hover:shadow-glow transition-all duration-300"
                      >
                        Create Account
                      </Button>
                    </SignUpButton>
                    
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">
                          Or
                        </span>
                      </div>
                    </div>
                    
                    <SignInButton mode="modal">
                      <Button variant="outline" size="lg" className="w-full">
                        Sign In
                      </Button>
                    </SignInButton>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </SignedOut>
    </>
  );
}