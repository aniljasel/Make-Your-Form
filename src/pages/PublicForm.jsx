import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import { CheckCircle, AlertCircle, ArrowLeft, Lock } from 'lucide-react';

export default function PublicForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({});
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        fetchForm();
    }, [id]);

    const fetchForm = async () => {
        try {
            const { data, error } = await supabase
                .from('forms')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            setForm(data);
        } catch (error) {
            console.error('Error fetching form:', error);
            setError('Form not found or unavailable');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (fieldId, value) => {
        setFormData(prev => ({ ...prev, [fieldId]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const loadingToast = toast.loading('Submitting response...');
        try {
            const { error } = await supabase
                .from('responses')
                .insert([{
                    form_id: id,
                    data: formData
                }]);

            if (error) throw error;
            toast.dismiss(loadingToast);
            toast.success('Response submitted successfully!');
            setSubmitted(true);
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Error submitting form:', error);
            toast.error('Failed to submit form. Please try again.');
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 text-red-500">
            <div className="text-center">
                <AlertCircle size={48} className="mx-auto mb-4" />
                <h1 className="text-2xl font-bold">{error}</h1>
            </div>
        </div>
    );

    if (submitted) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={32} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
                <p className="text-gray-500 mb-6">Your response has been recorded successfully.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="block w-full text-primary font-medium hover:underline mb-3 transition-colors"
                >
                    Submit another response
                </button>
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
                >
                    <ArrowLeft size={16} />
                    Go Back
                </button>
            </div>
        </div>
    );

    if (form && form.is_published === false) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center">
                <div className="w-16 h-16 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Lock size={32} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Form Not Available</h2>
                <p className="text-gray-500">This form is currently private and not accepting responses.</p>
            </div>
        </div>
    );

    const styles = form.styles || {};

    return (
        <div
            className="min-h-screen py-10 px-4 transition-colors"
            style={{
                backgroundColor: styles.backgroundColor || '#f9fafb',
                fontFamily: styles.fontFamily || 'Inter'
            }}
        >
            <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Header */}
                <div className="p-8 border-b border-gray-100 bg-white">
                    <h1
                        className="text-3xl font-bold mb-2 break-words"
                        style={{ color: styles.primaryColor || '#6366f1' }}
                    >
                        {form.title}
                    </h1>
                    {form.description && (
                        <p className="text-gray-500 whitespace-pre-wrap">{form.description}</p>
                    )}
                </div>

                {/* Form Fields */}
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {form.schema?.map((field) => (
                        <div key={field.id}>
                            <label
                                className="block text-sm font-medium mb-2"
                                style={{ color: styles.color || '#374151' }}
                            >
                                {field.label} {field.required && <span className="text-red-500">*</span>}
                            </label>

                            {field.type === 'text' && (
                                <input
                                    type="text"
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 outline-none transition-shadow"
                                    style={{ '--tw-ring-color': styles.primaryColor || '#6366f1' }}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                />
                            )}

                            {field.type === 'textarea' && (
                                <textarea
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    rows={4}
                                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 outline-none transition-shadow"
                                    style={{ '--tw-ring-color': styles.primaryColor || '#6366f1' }}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                />
                            )}

                            {field.type === 'select' && (
                                <select
                                    required={field.required}
                                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 outline-none transition-shadow"
                                    style={{ '--tw-ring-color': styles.primaryColor || '#6366f1' }}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                >
                                    <option value="">Select an option</option>
                                    {field.options?.map((opt, i) => (
                                        <option key={i} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            )}

                            {field.type === 'radio' && (
                                <div className="space-y-2">
                                    {field.options?.map((opt, i) => (
                                        <label key={i} className="flex items-center gap-3 cursor-pointer group">
                                            <div className="relative flex items-center">
                                                <input
                                                    type="radio"
                                                    name={field.id}
                                                    value={opt}
                                                    required={field.required}
                                                    className="peer sr-only"
                                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                />
                                                <div
                                                    className="w-5 h-5 border-2 border-gray-300 rounded-full peer-checked:border-(--primary) transition-colors"
                                                    style={{ '--primary': styles.primaryColor || '#6366f1' }}
                                                ></div>
                                                <div
                                                    className="absolute w-3 h-3 bg-(--primary) rounded-full left-1 top-1 scale-0 peer-checked:scale-100 transition-transform"
                                                    style={{ '--primary': styles.primaryColor || '#6366f1' }}
                                                ></div>
                                            </div>
                                            <span className="text-gray-700 font-medium">{opt}</span>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {field.type === 'checkbox' && (
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        required={field.required}
                                        className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                                        onChange={(e) => handleInputChange(field.id, e.target.checked)}
                                    />
                                    <span className="text-gray-700">Yes, I agree / confirm</span>
                                </label>
                            )}

                            {field.type === 'date' && (
                                <input
                                    type="date"
                                    required={field.required}
                                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 outline-none transition-shadow"
                                    style={{ '--tw-ring-color': styles.primaryColor || '#6366f1' }}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                />
                            )}

                            {field.type === 'file' && (
                                <input
                                    type="file"
                                    required={field.required}
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-colors"
                                    onChange={(e) => handleInputChange(field.id, e.target.files[0]?.name || 'File Uploaded')}
                                />
                            )}
                        </div>
                    ))}

                    <div className="pt-4">
                        <button
                            type="submit"
                            className="w-full py-3.5 px-6 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
                            style={{ backgroundColor: styles.primaryColor || '#6366f1' }}
                        >
                            Submit
                        </button>
                    </div>
                </form>
            </div>

            <div className="text-center mt-8 text-sm text-gray-400">
                Powered by <span className="font-semibold text-gray-500">FormBuilder</span>
            </div>
        </div>
    );
}
