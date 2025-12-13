import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    Save, ArrowLeft, Plus, Trash2, Settings,
    Type, CheckSquare, List, Calendar, GripVertical,
    Palette, MousePointer2, CircleDot, Upload, Globe, Lock
} from 'lucide-react';

// Draggable Field Item Component (unchanged props for now)
function SortableField({ field, isSelected, onSelect, onDelete, styles }) {
    // ... (useSortable hook code) ...
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: field.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            // ... (className same as before)
            className={`
        relative group flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-200 
        hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer mb-3
        ${isSelected ? 'ring-2 ring-primary border-primary shadow-md' : ''}
      `}
            onClick={(e) => {
                e.stopPropagation();
                onSelect(field);
            }}
        >
            {/* Drag Handle */}
            <div
                {...attributes}
                {...listeners}
                className="mt-1 text-gray-400 hover:text-primary cursor-grab active:cursor-grabbing transition-colors"
            >
                <GripVertical size={20} />
            </div>

            {/* Field Preview */}
            <div className="flex-1">
                <label
                    className="block text-sm font-medium mb-1 pointer-events-none transition-colors"
                    style={{ color: styles?.color || '#374151', fontFamily: styles?.fontFamily }}
                >
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>

                <div className="pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
                    {field.type === 'text' && (
                        <input type="text" className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50" placeholder={field.placeholder || "Text input"} disabled />
                    )}
                    {field.type === 'textarea' && (
                        <textarea className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50" rows="2" placeholder={field.placeholder} disabled></textarea>
                    )}
                    {field.type === 'select' && (
                        <select className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50" disabled>
                            <option>Select an option</option>
                            {field.options?.map((opt, i) => <option key={i}>{opt}</option>)}
                        </select>
                    )}
                    {field.type === 'radio' && (
                        <div className="space-y-2">
                            {field.options?.map((opt, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                                    <span className="text-sm text-gray-600">{opt}</span>
                                </div>
                            ))}
                        </div>
                    )}
                    {field.type === 'checkbox' && (
                        <div className="flex items-center gap-2">
                            <input type="checkbox" disabled className="rounded border-gray-300" />
                            <span className="text-gray-500">Checkbox option</span>
                        </div>
                    )}
                    {field.type === 'date' && (
                        <input type="date" className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50" disabled />
                    )}
                    {field.type === 'file' && (
                        <div className="w-full p-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 flex flex-col items-center justify-center text-gray-400">
                            <Upload size={24} className="mb-2" />
                            <span className="text-sm">File Upload Area</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Button */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onDelete(field.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
            >
                <Trash2 size={18} />
            </button>
        </div>
    );
}

export default function FormBuilder() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(null);
    const [fields, setFields] = useState([]);
    const [selectedField, setSelectedField] = useState(null);
    const [isPublished, setIsPublished] = useState(false);
    const [styles, setStyles] = useState({
        backgroundColor: '#ffffff',
        color: '#1f2937',
        primaryColor: '#6366f1',
        fontFamily: 'Inter',
        borderRadius: '0.5rem'
    });
    const [activeTab, setActiveTab] = useState('elements');
    const [showLeftSidebar, setShowLeftSidebar] = useState(true);
    const [showRightSidebar, setShowRightSidebar] = useState(true);

    // Responsive check
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setShowLeftSidebar(false);
                setShowRightSidebar(false);
            } else {
                setShowLeftSidebar(true);
                setShowRightSidebar(true);
            }
        };

        handleResize(); // Initial check
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // DnD Sensors
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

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
            setFields(data.schema || []);
            setIsPublished(data.is_published || false);
            setStyles({ ...styles, ...(data.styles || {}) });
        } catch (error) {
            console.error('Error fetching form:', error);
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        const loadingToast = toast.loading('Saving form...');
        try {
            const { error } = await supabase
                .from('forms')
                .update({
                    schema: fields,
                    styles: styles,
                    title: form.title,
                    description: form.description,
                    is_published: isPublished
                })
                .eq('id', id);

            if (error) throw error;
            toast.dismiss(loadingToast);
            toast.success('Form saved successfully!');
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Error saving form:', error);
            toast.error('Failed to save form. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const addField = (type) => {
        const newField = {
            id: crypto.randomUUID(),
            type,
            label: `New ${type} field`,
            required: false,
            options: ['select', 'radio'].includes(type) ? ['Option 1', 'Option 2'] : [],
            placeholder: ''
        };
        setFields([...fields, newField]);
        setSelectedField(newField);
        setActiveTab('properties');
        if (window.innerWidth < 1024) setShowRightSidebar(true);
    };

    const updateField = (key, value) => {
        if (!selectedField) return;
        const updated = { ...selectedField, [key]: value };
        setSelectedField(updated);
        setFields(fields.map(f => f.id === selectedField.id ? updated : f));
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (active.id !== over.id) {
            setFields((items) => {
                const oldIndex = items.findIndex(i => i.id === active.id);
                const newIndex = items.findIndex(i => i.id === over.id);
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    const deleteField = (fieldId) => {
        setFields(fields.filter(f => f.id !== fieldId));
        if (selectedField?.id === fieldId) {
            setSelectedField(null);
            setActiveTab('elements');
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
            {/* Top Bar */}
            <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 flex items-center justify-between shrink-0 z-10 shadow-sm gap-4">
                <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
                    <button onClick={() => navigate('/admin-dashboard')} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 shrink-0">
                        <ArrowLeft size={20} />
                    </button>
                    <input
                        type="text"
                        value={form?.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        className="text-lg md:text-xl font-bold bg-transparent border-none focus:ring-0 text-gray-800 placeholder-gray-400 w-full min-w-0 truncate"
                        placeholder="Form Title"
                    />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    {/* Publish Toggle */}
                    <div className="flex items-center gap-2 mr-2 bg-gray-100 p-1 rounded-lg">
                        <button
                            onClick={() => setIsPublished(!isPublished)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${isPublished
                                ? 'bg-green-500 text-white shadow-sm'
                                : 'text-gray-500 hover:text-gray-900'
                                }`}
                        >
                            {isPublished ? <Globe size={16} /> : <Lock size={16} />}
                            <span className="hidden sm:inline">{isPublished ? 'Public' : 'Private'}</span>
                        </button>
                    </div>

                    {/* Mobile Sidebar Toggles */}
                    <button
                        onClick={() => setShowLeftSidebar(!showLeftSidebar)}
                        className={`p-2 rounded-lg lg:hidden ${showLeftSidebar ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <List size={20} />
                    </button>
                    <button
                        onClick={() => setShowRightSidebar(!showRightSidebar)}
                        className={`p-2 rounded-lg lg:hidden ${showRightSidebar ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <Settings size={20} />
                    </button>

                    <button
                        onClick={() => window.open(`/form/${id}`, '_blank')}
                        className="text-primary font-medium text-sm hover:underline hidden md:flex items-center gap-1"
                    >
                        <MousePointer2 size={16} /> Preview
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="btn-primary py-2 px-3 md:px-4 rounded-lg flex items-center gap-2 font-medium text-sm md:text-base"
                    >
                        <Save size={18} />
                        <span className="hidden md:inline">{saving ? 'Saving...' : 'Save'}</span>
                    </button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden relative">
                {/* Left Sidebar - Toolbox */}
                <div className={`
                    absolute lg:relative z-20 h-full bg-white border-r border-gray-200 flex flex-col shrink-0 transition-all duration-300 ease-in-out shadow-xl lg:shadow-none
                    ${showLeftSidebar ? 'w-64 translate-x-0' : 'w-0 -translate-x-full lg:w-0 lg:-translate-x-full opacity-0 lg:opacity-100 overflow-hidden'}
                `}>
                    <div className="p-4 border-b border-gray-100">
                        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Form Elements</h3>
                        <div className="space-y-2">
                            <button onClick={() => addField('text')} className="w-full flex items-center gap-3 p-3 text-gray-600 hover:bg-indigo-50 hover:text-primary rounded-xl transition-colors text-left border border-transparent hover:border-primary/20">
                                <Type size={18} /> <span className="text-sm font-medium">Text Input</span>
                            </button>
                            <button onClick={() => addField('textarea')} className="w-full flex items-center gap-3 p-3 text-gray-600 hover:bg-indigo-50 hover:text-primary rounded-xl transition-colors text-left border border-transparent hover:border-primary/20">
                                <List size={18} /> <span className="text-sm font-medium">Text Area</span>
                            </button>
                            <button onClick={() => addField('select')} className="w-full flex items-center gap-3 p-3 text-gray-600 hover:bg-indigo-50 hover:text-primary rounded-xl transition-colors text-left border border-transparent hover:border-primary/20">
                                <CheckSquare size={18} /> <span className="text-sm font-medium">Dropdown</span>
                            </button>
                            <button onClick={() => addField('radio')} className="w-full flex items-center gap-3 p-3 text-gray-600 hover:bg-indigo-50 hover:text-primary rounded-xl transition-colors text-left border border-transparent hover:border-primary/20">
                                <CircleDot size={18} /> <span className="text-sm font-medium">Radio Group</span>
                            </button>
                            <button onClick={() => addField('checkbox')} className="w-full flex items-center gap-3 p-3 text-gray-600 hover:bg-indigo-50 hover:text-primary rounded-xl transition-colors text-left border border-transparent hover:border-primary/20">
                                <CheckSquare size={18} /> <span className="text-sm font-medium">Checkbox</span>
                            </button>
                            <button onClick={() => addField('date')} className="w-full flex items-center gap-3 p-3 text-gray-600 hover:bg-indigo-50 hover:text-primary rounded-xl transition-colors text-left border border-transparent hover:border-primary/20">
                                <Calendar size={18} /> <span className="text-sm font-medium">Date Picker</span>
                            </button>
                            <button onClick={() => addField('file')} className="w-full flex items-center gap-3 p-3 text-gray-600 hover:bg-indigo-50 hover:text-primary rounded-xl transition-colors text-left border border-transparent hover:border-primary/20">
                                <Upload size={18} /> <span className="text-sm font-medium">File Upload</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Center Canvas */}
                <div
                    className="flex-1 overflow-y-auto flex justify-center p-4 md:p-8 bg-gray-50/50"
                    onClick={() => {
                        setSelectedField(null);
                        setActiveTab(selectedField ? 'design' : 'elements');
                        if (window.innerWidth < 1024) {
                            setShowLeftSidebar(false);
                            setShowRightSidebar(false);
                        }
                    }}
                >
                    <div
                        className="w-full max-w-2xl min-h-[600px] h-fit bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-10 transition-all duration-300 ease-in-out hover:shadow-md"
                        style={{
                            backgroundColor: styles.backgroundColor,
                            fontFamily: styles.fontFamily
                        }}
                    >
                        <div className="mb-8 p-4 border-b border-gray-100 border-dashed group/header hover:bg-gray-50 rounded-lg transition-colors">
                            <input
                                type="text"
                                value={form?.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                className="w-full text-2xl md:text-3xl font-bold mb-2 bg-transparent border-none focus:ring-0 p-0 placeholder-gray-300"
                                placeholder="Untitled Form"
                                style={{ color: styles.primaryColor }}
                            />
                            <textarea
                                value={form?.description || ''}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className="w-full bg-transparent border-none focus:ring-0 p-0 text-gray-500 placeholder-gray-400 resize-none"
                                placeholder="Form Description (optional)"
                                rows={2}
                            />
                        </div>

                        {fields.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-white/50">
                                <Plus size={48} className="mb-4 text-gray-300" />
                                <p>Drag or click elements to start building</p>
                            </div>
                        ) : (
                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleDragEnd}
                            >
                                <SortableContext
                                    items={fields}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {fields.map(field => (
                                        <SortableField
                                            key={field.id}
                                            field={field}
                                            isSelected={selectedField?.id === field.id}
                                            onSelect={(f) => {
                                                setSelectedField(f);
                                                setActiveTab('properties');
                                                if (window.innerWidth < 1024) setShowRightSidebar(true);
                                            }}
                                            onDelete={deleteField}
                                            styles={styles}
                                        />
                                    ))}
                                </SortableContext>
                            </DndContext>
                        )}

                        <div className="mt-8 pt-4 border-t border-gray-100">
                            <button
                                className="w-full py-3 rounded-lg text-white font-medium opacity-50 cursor-not-allowed"
                                style={{ backgroundColor: styles.primaryColor }}
                                disabled
                            >
                                Submit Form (Preview)
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar - Properties & Design */}
                <div className={`
                    absolute right-0 lg:relative z-20 h-full bg-white border-l border-gray-200 flex flex-col shrink-0 transition-all duration-300 ease-in-out shadow-xl lg:shadow-none
                    ${showRightSidebar ? 'w-80 translate-x-0' : 'w-0 translate-x-full lg:w-0 lg:translate-x-full opacity-0 lg:opacity-100 overflow-hidden'}
                `}>
                    <div className="flex border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab('properties')}
                            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'properties' ? 'text-primary border-b-2 border-primary bg-indigo-50/50' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Settings size={16} /> Properties
                        </button>
                        <button
                            onClick={() => setActiveTab('design')}
                            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'design' ? 'text-primary border-b-2 border-primary bg-indigo-50/50' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Palette size={16} /> Design
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5">
                        {activeTab === 'properties' ? (
                            selectedField ? (
                                <div className="space-y-5 animate-in fade-in slide-in-from-right-5 duration-200">
                                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Edit Field</h3>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1">Field Label</label>
                                        <input
                                            type="text"
                                            value={selectedField.label}
                                            onChange={(e) => updateField('label', e.target.value)}
                                            className="w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                        />
                                    </div>

                                    {['text', 'textarea'].includes(selectedField.type) && (
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 mb-1">Placeholder Text</label>
                                            <input
                                                type="text"
                                                value={selectedField.placeholder || ''}
                                                onChange={(e) => updateField('placeholder', e.target.value)}
                                                className="w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:border-primary outline-none"
                                            />
                                        </div>
                                    )}

                                    {['select', 'radio'].includes(selectedField.type) && (
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 mb-1">Options (comma separated)</label>
                                            <textarea
                                                value={selectedField.options?.join(', ')}
                                                onChange={(e) => updateField('options', e.target.value.split(',').map(s => s.trim()))}
                                                className="w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:border-primary outline-none"
                                                rows="4"
                                                placeholder="Option 1, Option 2, Option 3"
                                            />
                                        </div>
                                    )}

                                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                        <input
                                            type="checkbox"
                                            id="req"
                                            checked={selectedField.required}
                                            onChange={(e) => updateField('required', e.target.checked)}
                                            className="rounded border-gray-300 text-primary focus:ring-primary w-4 h-4"
                                        />
                                        <label htmlFor="req" className="text-sm font-medium text-gray-700 cursor-pointer select-none">Required Field</label>
                                    </div>

                                    <div className="pt-4 border-t border-gray-100">
                                        <button
                                            onClick={() => deleteField(selectedField.id)}
                                            className="w-full py-2.5 text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 round-lg font-medium transition-colors flex items-center justify-center gap-2 rounded-lg"
                                        >
                                            <Trash2 size={16} /> Delete Field
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-64 text-gray-400 text-center">
                                    <MousePointer2 size={32} className="mb-3 opacity-20" />
                                    <p className="text-sm">Select a field on the canvas to edit properties</p>
                                    <button onClick={() => setActiveTab('design')} className="mt-4 text-primary text-sm hover:underline">
                                        Or customize design
                                    </button>
                                </div>
                            )
                        ) : (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-5 duration-200">
                                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Form Styling</h3>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-2">Background Color</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={styles.backgroundColor}
                                            onChange={(e) => setStyles({ ...styles, backgroundColor: e.target.value })}
                                            className="h-10 w-20 rounded cursor-pointer"
                                        />
                                        <span className="text-sm text-gray-600 font-mono">{styles.backgroundColor}</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-2">Primary Color (Buttons/Titles)</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={styles.primaryColor}
                                            onChange={(e) => setStyles({ ...styles, primaryColor: e.target.value })}
                                            className="h-10 w-20 rounded cursor-pointer"
                                        />
                                        <span className="text-sm text-gray-600 font-mono">{styles.primaryColor}</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-2">Text Color</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={styles.color}
                                            onChange={(e) => setStyles({ ...styles, color: e.target.value })}
                                            className="h-10 w-20 rounded cursor-pointer"
                                        />
                                        <span className="text-sm text-gray-600 font-mono">{styles.color}</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-2">Font Family</label>
                                    <select
                                        value={styles.fontFamily}
                                        onChange={(e) => setStyles({ ...styles, fontFamily: e.target.value })}
                                        className="w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:border-primary outline-none"
                                    >
                                        <option value="Inter">Inter (Sans-Serif)</option>
                                        <option value="Times New Roman">Serif</option>
                                        <option value="Courier New">Monospace</option>
                                        <option value="Arial">Arial</option>
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
