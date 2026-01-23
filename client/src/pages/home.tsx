import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicLayout } from "@/components/public-layout";
import { useQuery } from "@tanstack/react-query";
import { 
  BookOpen, 
  Users, 
  CheckCircle2,
  ArrowRight,
  Shield,
  Clock,
  FileText,
  Heart,
  Sparkles,
  ClipboardList
} from "lucide-react";
import type { Webinar } from "@shared/schema";

const whyChooseUs = [
  {
    icon: BookOpen,
    title: "Expert-Led Education",
    description: "Learn from certified estate planning attorneys and financial advisors who break down complex concepts into simple, actionable insights.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    icon: ClipboardList,
    title: "Unbiased Information",
    description: "Get objective education without sales pressure. Understand your options before making any commitments or purchases.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    icon: Heart,
    title: "Protect Your Family",
    description: "Learn how to safeguard your loved ones' future with proper planning strategies tailored to your unique situation.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    icon: Clock,
    title: "Flexible Learning",
    description: "Access live webinars at convenient times or review recorded sessions. Learn at your own pace from anywhere.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    icon: FileText,
    title: "Practical Resources",
    description: "Receive downloadable checklists, guides, and templates to help you organize and document effectively.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    icon: Sparkles,
    title: "Free to Start",
    description: "Begin your estate planning journey with our complimentary introductory webinars. No credit card required.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
];

const estatePlanChecklist = [
  "Who inherits your assets and when",
  "Who cares for your minor children",
  "Who makes decisions if you're incapacitated",
  "How to minimize taxes and probate costs",
  "Your healthcare and end-of-life wishes",
];

export default function HomePage() {
  const { data: webinars } = useQuery<Webinar[]>({
    queryKey: ["/api/webinars"],
  });

  const upcomingWebinar = webinars?.find(w => new Date(w.date) > new Date() && w.isFree);

  return (
    <PublicLayout>
      {/* Hero Section - Dark Background */}
      <section className="hero-gradient">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Left Column - Text */}
            <div className="text-hero">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm mb-6">
                <Shield className="h-4 w-4 text-amber-500" />
                <span className="text-amber-500">Trusted by 10,000+ Families</span>
              </div>
              
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
                Learn Estate<br />Planning<br />
                <span className="text-gold italic">Before You Buy</span>
              </h1>
              
              <p className="text-lg text-gray-400 mb-8 max-w-lg">
                Make informed decisions about protecting your family's future. Our 
                expert-led webinars demystify estate planning concepts so you can 
                confidently choose the right path.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/webinars">
                  <Button size="lg" className="gap-2" data-testid="button-cta-webinars">
                    Attend Free Webinar
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/education">
                  <Button size="lg" variant="outline" className="gap-2 border-gray-600 text-gray-300" data-testid="button-cta-education">
                    Explore Resources
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Column - Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
              {/* Stat Card 1 - Expert Webinars */}
              <Card className="stat-card-dark rounded-xl border border-gray-700/50">
                <CardContent className="p-5">
                  <BookOpen className="h-8 w-8 text-amber-500 mb-3" />
                  <div className="text-3xl font-bold text-white mb-1">50+</div>
                  <div className="text-sm text-gray-400">Expert Webinars</div>
                </CardContent>
              </Card>

              {/* Stat Card 2 - Families Educated */}
              <Card className="stat-card-dark rounded-xl border border-gray-700/50">
                <CardContent className="p-5">
                  <Users className="h-8 w-8 text-blue-400 mb-3" />
                  <div className="text-3xl font-bold text-white mb-1">10K+</div>
                  <div className="text-sm text-gray-400">Families Educated</div>
                </CardContent>
              </Card>

              {/* Stat Card 3 - Satisfaction Rate */}
              <Card className="stat-card-dark rounded-xl border border-gray-700/50">
                <CardContent className="p-5">
                  <Shield className="h-8 w-8 text-amber-500 mb-3" />
                  <div className="text-3xl font-bold text-white mb-1">98%</div>
                  <div className="text-sm text-gray-400">Satisfaction Rate</div>
                </CardContent>
              </Card>

              {/* Next Webinar Card */}
              {upcomingWebinar && (
                <Card className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl border-0">
                  <CardContent className="p-5">
                    <div className="text-xs font-medium text-amber-200 mb-2">Next Free Webinar</div>
                    <div className="text-lg font-semibold text-white mb-1 line-clamp-2">
                      {upcomingWebinar.title}
                    </div>
                    <div className="text-sm text-amber-100">
                      {new Date(upcomingWebinar.date).toLocaleDateString('en-US', { weekday: 'long' })}, {new Date(upcomingWebinar.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {!upcomingWebinar && (
                <Card className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl border-0">
                  <CardContent className="p-5">
                    <div className="text-xs font-medium text-amber-200 mb-2">Next Free Webinar</div>
                    <div className="text-lg font-semibold text-white mb-1">
                      Estate Planning 101
                    </div>
                    <div className="text-sm text-amber-100">Coming Soon</div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section - Light Background */}
      <section className="py-20 bg-white dark:bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-3">
              WHY CHOOSE US
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Education That Empowers
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We believe informed decisions lead to better outcomes. Our mission is to educate, not sell—
              giving you the knowledge to make confident choices.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {whyChooseUs.map((item, index) => (
              <Card key={index} className="hover-elevate border">
                <CardContent className="p-6">
                  <div className={`h-12 w-12 rounded-lg ${item.bgColor} flex items-center justify-center mb-4`}>
                    <item.icon className={`h-6 w-6 ${item.color}`} />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* What is Estate Planning Section */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6">
                What is Estate Planning?
              </h2>
              <p className="text-muted-foreground mb-6">
                Estate planning is the process of arranging for the management and 
                distribution of your assets during your lifetime and after death. It's not 
                just for the wealthy—everyone can benefit from having a clear plan in 
                place.
              </p>
              <p className="text-muted-foreground mb-6">
                A comprehensive estate plan addresses:
              </p>
              
              <ul className="space-y-3">
                {estatePlanChecklist.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              
              <Link href="/education">
                <Button className="mt-8 gap-2" data-testid="button-learn-more">
                  Learn More
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            
            <div className="relative">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-800">
                <img 
                  src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80" 
                  alt="Estate planning calculator and documents"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 hero-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center text-hero">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Ready to Take Control of Your Future?
            </h2>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              Join thousands of families who have learned how to protect their 
              legacy through our educational webinars.
            </p>
            <Link href="/webinars">
              <Button 
                size="lg" 
                className="gap-2"
                data-testid="button-cta-register"
              >
                Register for Free Webinar
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
