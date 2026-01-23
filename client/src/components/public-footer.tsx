import { Shield } from "lucide-react";
import { Link } from "wouter";

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Shield className="h-5 w-5" />
              </div>
              <span className="font-serif text-xl font-semibold">
                EstatePlan Pro
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md">
              Empowering individuals and families with comprehensive estate planning education. 
              Learn before you plan, plan before you need.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/education" className="hover:text-foreground transition-colors">
                  Education
                </Link>
              </li>
              <li>
                <Link href="/webinars" className="hover:text-foreground transition-colors">
                  Webinars
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/privacy" className="hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} EstatePlan Pro. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground max-w-lg text-center md:text-right">
              Disclaimer: This platform provides educational content only and does not constitute legal advice. 
              Please consult with a qualified attorney for your specific estate planning needs.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
