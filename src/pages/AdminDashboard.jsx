import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, Trash2, LogOut, ExternalLink, Edit, Copy, List } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminDashboard() {
    const [forms, setForms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchSessionAndForms();
    }, []);

    const fetchSessionAndForms = async () => {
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
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateForm = async () => {
        const loadingToast = toast.loading('Creating form...');
        try {
            const { data, error } = await supabase
                .from('forms')
                .insert([{
                    user_id: user.id,
                    title: 'Untitled Form',
                    schema: [],
                    styles: {}
                }])
                .select()
                .single();

            if (error) throw error;
            toast.dismiss(loadingToast);
            toast.success('Form created successfully!');
            navigate(`/builder/${data.id}`);
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Error creating form:', error);
            toast.error('Failed to create form. Please try again.');
        }
    };

    const handleDuplicate = async (form) => {
        const loadingToast = toast.loading('Duplicating form...');
        try {
            const { data, error } = await supabase
                .from('forms')
                .insert([{
                    user_id: user.id,
                    title: `Copy of ${form.title}`,
                    schema: form.schema,
                    styles: form.styles
                }])
                .select()
                .single();

            if (error) throw error;
            setForms([data, ...forms]);
            toast.dismiss(loadingToast);
            toast.success('Form duplicated successfully!');
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Error duplicating form:', error);
            toast.error('Failed to duplicate form.');
        }
    };

    const handleDelete = async (id) => {

        const loadingToast = toast.loading('Deleting form...');
        try {
            const { error } = await supabase.from('forms').delete().eq('id', id);
            if (error) throw error;
            setForms(forms.filter(f => f.id !== id));
            toast.dismiss(loadingToast);
            toast.success('Form deleted successfully');
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Error deleting form:', error);
            toast.error('Failed to delete form.');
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

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-light">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-light">
            {/* Navbar */}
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
                        <button
                            onClick={handleLogout}
                            className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 hover:text-red-500 transition-colors"
                            title="Logout"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold text-gray-800">My Forms</h1>
                    <button
                        onClick={handleCreateForm}
                        className="btn-primary px-4 py-2 rounded-lg flex items-center gap-2 font-medium"
                    >
                        <Plus size={20} />
                        Create New Form
                    </button>
                </div>

                {forms.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileText className="text-gray-400" size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No forms yet</h3>
                        <p className="text-gray-500 mb-6">Create your first form to start collecting responses.</p>
                        <button
                            onClick={handleCreateForm}
                            className="text-primary hover:text-secondary font-medium transition-colors"
                        >
                            Create a form now &rarr;
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {forms.map((form) => (
                            <div
                                key={form.id}
                                className="group bg-white rounded-xl border border-gray-200 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 flex flex-col overflow-hidden"
                            >
                                <div className="p-6 flex-1">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <FileText size={20} />
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => navigate(`/responses/${form.id}`)}
                                                className="p-1.5 text-gray-400 hover:text-primary hover:bg-indigo-50 rounded-md transition-colors"
                                                title="View Responses"
                                            >
                                                <List size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDuplicate(form)}
                                                className="p-1.5 text-gray-400 hover:text-primary hover:bg-indigo-50 rounded-md transition-colors"
                                                title="Duplicate"
                                            >
                                                <Copy size={16} />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    toast((t) => (
                                                        <div className="min-w-[300px] p-2">
                                                            <div className="flex items-center gap-3 mb-2">
                                                                <div className="w-10 h-10 bg-red-100 text-red-500 rounded-full flex items-center justify-center shrink-0">
                                                                    <Trash2 size={20} />
                                                                </div>
                                                                <div>
                                                                    <h3 className="font-bold text-gray-900">Delete Form?</h3>
                                                                    <p className="text-xs text-gray-500">This cannot be undone.</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-3 mt-4">
                                                                <button
                                                                    onClick={() => toast.dismiss(t.id)}
                                                                    className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold transition-colors"
                                                                >
                                                                    Cancel
                                                                </button>
                                                                <button
                                                                    onClick={() => {
                                                                        toast.dismiss(t.id);
                                                                        handleDelete(form.id);
                                                                    }}
                                                                    className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-red-200 transition-all"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ), { duration: Infinity, position: 'top-center', style: { borderRadius: '16px', padding: '8px' }, icon: null });
                                                }}
                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <h3 className="font-semibold text-lg text-gray-900 mb-1 truncate">
                                        {form.title || 'Untitled Form'}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Created {new Date(form.created_at).toLocaleDateString()}
                                    </p>
                                </div>

                                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
                                    <button
                                        onClick={() => navigate(`/builder/${form.id}`)}
                                        className="flex-1 py-2 px-3 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Edit size={14} />
                                        Edit
                                    </button>
                                    {form.is_published && (
                                        <button
                                            onClick={() => window.open(`/form/${form.id}`, '_blank')}
                                            className="py-2 px-3 text-gray-500 hover:text-primary transition-colors"
                                            title="View Public Form"
                                        >
                                            <ExternalLink size={18} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
