import { Outlet, Link } from 'react-router-dom';
import { Bus } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary to-primary/80 flex flex-col">
      <div className="p-6">
        <Link to="/" className="inline-flex items-center gap-2 text-primary-foreground hover:opacity-80 transition-opacity">
          <Bus className="h-8 w-8" />
          <span className="text-xl font-bold tracking-tight">QuickBus</span>
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
