import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Download, FileText, Search } from 'lucide-react';

export default function FormResponses() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(null);
    const [responses, setResponses] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            // Fetch form details for schema (headers)
            const { data: formData, error: formError } = await supabase
                .from('forms')
                .select('*')
                .eq('id', id)
                .single();

            if (formError) throw formError;
            setForm(formData);

            // Fetch responses
            const { data: responseData, error: responseError } = await supabase
                .from('responses')
                .select('*')
                .eq('form_id', id);

            if (responseError) throw responseError;
            setResponses(responseData || []);

        } catch (error) {
            console.error('Error fetching data:', error);
            alert('Failed to load responses');
        } finally {
            setLoading(false);
        }
    };

    const handleExportCSV = () => {
        if (!form || responses.length === 0) return;

        // Headers
        const headers = ['Submitted At', ...form.schema.map(f => f.label)];

        // Rows
        const rows = responses.map(r => {
            const date = r.created_at ? new Date(r.created_at).toLocaleString() : 'N/A';
            const values = form.schema.map(f => {
                const val = r.data[f.id];
                return val ? `"${String(val).replace(/"/g, '""')}"` : ''; // Escape quotes
            });
            return [date, ...values].join(',');
        });

        const csvContent = [headers.join(','), ...rows].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${form.title}_responses.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredResponses = responses.filter(r =>
        JSON.stringify(r.data).toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-4 md:px-8 py-4 md:py-5 flex flex-col md:flex-row items-start md:items-center justify-between sticky top-0 z-10 w-full gap-4">
                <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto">
                    <button onClick={() => navigate('/admin-dashboard')} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors shrink-0">
                        <ArrowLeft size={20} />
                    </button>
                    <div className="min-w-0 flex-1">
                        <h1 className="text-lg md:text-xl font-bold text-gray-900 truncate">{form?.title}</h1>
                        <p className="text-sm text-gray-500">{responses.length} response{responses.length !== 1 ? 's' : ''} collected</p>
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                    <div className="relative w-full sm:w-auto">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search responses..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm"
                        />
                    </div>
                    <button
                        onClick={handleExportCSV}
                        disabled={responses.length === 0}
                        className="btn-primary py-2 px-4 rounded-lg flex items-center justify-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                        <Download size={18} />
                        <span>Export CSV</span>
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-4 md:p-8 overflow-auto">
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    {responses.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FileText className="text-gray-400" size={32} />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">No responses yet</h3>
                            <p className="text-gray-500">Share your form to start collecting data.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-gray-600 whitespace-nowrap w-48">Submitted At</th>
                                        {form?.schema.map(field => (
                                            <th key={field.id} className="px-6 py-4 font-semibold text-gray-600 whitespace-nowrap min-w-[150px]">
                                                {field.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredResponses.map((response) => (
                                        <tr key={response.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                                                {response.created_at ? new Date(response.created_at).toLocaleString() : 'N/A'}
                                            </td>
                                            {form?.schema.map(field => (
                                                <td key={field.id} className="px-6 py-4 text-gray-900 max-w-xs truncate" title={String(response.data[field.id] || '')}>
                                                    {String(response.data[field.id] || '-')}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredResponses.length === 0 && searchTerm && (
                                <div className="p-8 text-center text-gray-500">
                                    No results found matching "{searchTerm}"
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
