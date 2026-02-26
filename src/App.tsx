import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Dashboard } from '@/pages/Dashboard';
import { Patients } from '@/pages/Patients';
import { Appointments } from '@/pages/Appointments';
import { MedicalRecords } from '@/pages/MedicalRecords';
import { Prescriptions } from '@/pages/Prescriptions';
import { Profile } from '@/pages/Profile';
import { Notifications } from '@/pages/Notifications';
import { Settings } from '@/pages/Settings';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';

// Simple router component
function Router() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check auth session
    supabase.auth.getSession().then(() => {
      setLoading(false);
    });

    // Listen for navigation
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);

    // Intercept link clicks
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      
      if (anchor && anchor.href && anchor.href.startsWith(window.location.origin)) {
        const path = new URL(anchor.href).pathname;
        if (path !== currentPath) {
          e.preventDefault();
          window.history.pushState({}, '', path);
          setCurrentPath(path);
        }
      }
    };

    document.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleClick);
    };
  }, [currentPath]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Render the appropriate component based on the current path
  const renderRoute = () => {
    switch (currentPath) {
      case '/':
      case '/dashboard':
        return <Dashboard />;
      case '/patients':
        return <Patients />;
      case '/appointments':
        return <Appointments />;
      case '/records':
        return <MedicalRecords />;
      case '/prescriptions':
        return <Prescriptions />;
      case '/profile':
        return <Profile />;
      case '/notifications':
        return <Notifications />;
      case '/settings':
        return <Settings />;
      default:
        // Check if it's a patient detail page
        if (currentPath.startsWith('/patients/')) {
          return <Patients />;
        }
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      {renderRoute()}
    </Layout>
  );
}

function App() {
  return <Router />;
}

export default App;
