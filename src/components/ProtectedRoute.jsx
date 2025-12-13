import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function ProtectedRoute({ children, role }) {
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const location = useLocation();

    useEffect(() => {
        let mounted = true;

        const checkAuth = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();

                if (!session) {
                    if (mounted) setAuthorized(false);
                    return;
                }

                const email = session.user.email;
                // Strict Role Check for Admin
                if (role === 'admin' && email !== 'schedule.manager4@gmail.com') {
                    if (mounted) setAuthorized(false);
                } else {
                    if (mounted) setAuthorized(true);
                }
            } catch (error) {
                console.error("Auth check failed", error);
                if (mounted) setAuthorized(false);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        checkAuth();

        // Secure Tabs: Listen for auth state changes (e.g., logout in another tab)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_OUT') {
                if (mounted) {
                    setAuthorized(false);
                    setLoading(false);
                }
            } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
                // Re-verify if needed, but usually session is enough
                if (session && mounted) {
                    const email = session.user.email;
                    if (role === 'admin' && email !== 'schedule.manager4@gmail.com') {
                        setAuthorized(false);
                    } else {
                        setAuthorized(true);
                    }
                    setLoading(false);
                }
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [role]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!authorized) {
        // Redirect to login if not authorized, remembering where they tried to go
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}
