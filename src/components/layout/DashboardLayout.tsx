import { UserButton } from "@clerk/clerk-react";
import { Bell, Heart, Home, PawPrint, Users, Calendar, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const navigationItems = [
  { href: "/", icon: Home, label: "Dashboard", gradient: "from-primary to-primary-glow" },
  { href: "/pets", icon: PawPrint, label: "My Pets", gradient: "from-accent to-amber-300" },
  { href: "/health", icon: Heart, label: "Health", gradient: "from-red-400 to-pink-400" },
  { href: "/feeding", icon: Calendar, label: "Feeding", gradient: "from-green-400 to-emerald-400" },
  { href: "/community", icon: Users, label: "Community", gradient: "from-purple-400 to-violet-400" },
  { href: "/reminders", icon: Bell, label: "Reminders", gradient: "from-blue-400 to-cyan-400" },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-accent/20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-card/80 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shadow-soft">
                <PawPrint className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                  PawPal
                </h1>
                <p className="text-xs text-muted-foreground">Pet Care & Community</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-2 w-2 bg-destructive rounded-full" />
              </Button>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8"
                  }
                }}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 flex gap-6">
        {/* Sidebar */}
        <aside className="w-64 shrink-0">
          <Card className="p-4 shadow-card border-border/50">
            <nav className="space-y-2">
              {navigationItems.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                      isActive
                        ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                        : "hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className={cn(
                        "p-1.5 rounded-md transition-all duration-200",
                        isActive
                          ? `bg-gradient-to-br ${item.gradient} shadow-glow`
                          : "bg-muted/50 group-hover:bg-muted"
                      )}>
                        <item.icon className={cn(
                          "h-4 w-4 transition-colors",
                          isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground"
                        )} />
                      </div>
                      <span className="font-medium">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
              
              <Separator className="my-4" />
              
              <NavLink
                to="/settings"
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                    isActive
                      ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                      : "hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                  )
                }
              >
                <div className="p-1.5 rounded-md bg-muted/50 group-hover:bg-muted transition-all duration-200">
                  <Settings className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                </div>
                <span className="font-medium">Settings</span>
              </NavLink>
            </nav>
          </Card>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}