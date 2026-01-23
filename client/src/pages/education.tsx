import { PublicLayout } from "@/components/public-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  BookOpen, 
  FileText, 
  Scale, 
  Heart, 
  Users, 
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

const estatePlanChecklist = [
  "Who inherits your assets and when",
  "Who cares for your minor children",
  "Who makes decisions if you're incapacitated",
  "How to minimize taxes and probate costs",
  "Your healthcare and end-of-life wishes",
];

const essentialDocuments = [
  {
    title: "Last Will & Testament",
    description: "Specifies how your assets should be distributed and names guardians for minor children.",
    icon: FileText,
  },
  {
    title: "Living Trust",
    description: "Allows assets to transfer without probate and provides management if you become incapacitated.",
    icon: ShieldCheck,
  },
  {
    title: "Power of Attorney",
    description: "Designates someone to make financial decisions on your behalf if you cannot.",
    icon: Scale,
  },
  {
    title: "Healthcare Directive",
    description: "Outlines your medical care wishes and appoints a healthcare decision-maker.",
    icon: Heart,
  },
];

const comparisonData = {
  will: {
    title: "Last Will & Testament",
    icon: FileText,
    pros: [
      "Simple and inexpensive to create",
      "Names guardians for minor children",
      "Specifies funeral wishes",
      "Easy to update or revoke",
    ],
    cons: [
      "Goes through probate court",
      "Becomes public record",
      "Only takes effect after death",
      "Can be contested more easily",
    ],
    bestFor: "Simple estates, naming guardians for children, specific bequests",
  },
  trust: {
    title: "Living Trust",
    icon: ShieldCheck,
    pros: [
      "Avoids probate process",
      "Maintains privacy",
      "Can manage assets if incapacitated",
      "Harder to contest",
    ],
    cons: [
      "More expensive to set up",
      "Requires transferring assets into trust",
      "More complex to maintain",
      "Doesn't name guardians for children",
    ],
    bestFor: "Larger estates, privacy concerns, complex family situations, real estate in multiple states",
  },
};

export default function EducationPage() {
  return (
    <PublicLayout>
      {/* Hero Section - Dark Background */}
      <section className="hero-gradient">
        <div className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm mb-6">
              <BookOpen className="h-4 w-4 text-amber-500" />
              <span className="text-amber-500">Education Center</span>
            </div>
            
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-hero">
              Understanding Estate Planning
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl">
              Learn the fundamentals of estate planning to protect your family and assets. Make 
              informed decisions with knowledge, not pressure.
            </p>
          </div>
        </div>
      </section>

      {/* What is Estate Planning */}
      <section className="py-16 bg-white dark:bg-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6">
                What is Estate Planning?
              </h2>
              <p className="text-muted-foreground mb-4">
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

      {/* Essential Documents */}
      <section className="py-16 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Essential Estate Planning Documents
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A complete estate plan typically includes these key documents
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {essentialDocuments.map((doc, index) => (
              <Card key={index} className="hover-elevate">
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-lg bg-amber-500/10 flex items-center justify-center mb-4">
                    <doc.icon className="h-6 w-6 text-amber-500" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{doc.title}</h3>
                  <p className="text-sm text-muted-foreground">{doc.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Will vs Trust Comparison */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Will vs. Trust: Understanding the Difference
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Both wills and trusts are essential estate planning tools, but they serve 
              different purposes. Here's how they compare.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {Object.entries(comparisonData).map(([key, data]) => (
              <Card key={key} className="overflow-hidden">
                <CardHeader className="bg-amber-500/5">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                      <data.icon className="h-5 w-5 text-amber-500" />
                    </div>
                    <CardTitle className="text-xl">{data.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      Advantages
                    </h4>
                    <ul className="space-y-2">
                      {data.pros.map((pro, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-green-600 mt-1">+</span>
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      Considerations
                    </h4>
                    <ul className="space-y-2">
                      {data.cons.map((con, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-amber-600 mt-1">-</span>
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="pt-4 border-t border-border">
                    <p className="text-sm">
                      <span className="font-semibold">Best for:</span>{" "}
                      <span className="text-muted-foreground">{data.bestFor}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 hero-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center text-hero">
            <h2 className="font-serif text-3xl font-bold mb-4">
              Ready to Learn More?
            </h2>
            <p className="text-gray-400 mb-8">
              Join our live webinars for in-depth discussions with estate planning 
              experts. Ask questions and get personalized insights.
            </p>
            <Link href="/webinars">
              <Button size="lg" className="gap-2" data-testid="button-view-webinars">
                View Upcoming Webinars
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
