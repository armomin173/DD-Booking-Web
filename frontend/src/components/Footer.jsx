import { Bus } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-secondary border-t border-border">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Bus className="h-5 w-5" />
            <span className="font-medium">QuickBus</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <span>© {currentYear} QuickBus. All rights reserved.</span>
            <a href="mailto:contact@quickbus.com" className="hover:text-foreground transition-colors">
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
