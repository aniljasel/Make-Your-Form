import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { FileText, LogOut, ArrowRight, ClipboardList } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function UserDashboard() {
    const [forms, setForms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);

            const { data, error } = await supabase
                .from('forms')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setForms(data || []);
        } catch (error) {
            console.error('Error fetching forms:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        toast((t) => (
            <div className="min-w-[300px] p-2">
                <h3 className="font-bold text-gray-900 mb-1 text-lg">Sign Out</h3>
                <p className="text-gray-500 mb-4 text-sm">Are you sure you want to end your session?</p>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={async () => {
                            toast.dismiss(t.id);
                            await supabase.auth.signOut();
                            toast.success('Logged out successfully');
                            navigate('/login');
                        }}
                        className="flex-1 px-4 py-2 bg-gray-900 hover:bg-black text-white rounded-xl text-sm font-semibold shadow-lg shadow-gray-200 transition-all"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        ), { duration: Infinity, position: 'top-center', style: { borderRadius: '16px', padding: '8px' }, icon: null });
    };

    if (loading) return <div className="p-10 text-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-light">
            <nav className="glass-panel sticky top-0 z-50 border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-linear-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center text-white shadow-md transform -rotate-3">
                            <FileText size={20} />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-linear-to-r from-gray-900 to-gray-700">
                            FormBuilder
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600 hidden sm:block">{user?.email}</span>
                        <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors">
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 py-8">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Available Forms</h1>

                {forms.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-dashed">
                        <p className="text-gray-500">No forms available to fill right now.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {forms.map((form) => (
                            <div key={form.id} className="bg-white p-6 rounded-xl border hover:shadow-lg transition-all">
                                <h3 className="font-semibold text-lg text-gray-900 mb-2">{form.title}</h3>
                                <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                                    {form.description || 'No description provided.'}
                                </p>
                                <button
                                    onClick={() => navigate(`/form/${form.id}`)}
                                    className="w-full py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                                >
                                    Fill Form <ArrowRight size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}