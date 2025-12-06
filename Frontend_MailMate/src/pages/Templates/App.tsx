import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../Dashboard/components/Sidebar';
import { Plus, Upload, X, Trash2, Edit2, FileCode, Eye, Search } from 'lucide-react';
import { templateService, Template } from '../../services/templates';

export default function Templates() {
    const navigate = useNavigate();
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Create/Edit State
    const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
    const [name, setName] = useState('');
    const [htmlContent, setHtmlContent] = useState('');

    // Upload State
    const [uploadName, setUploadName] = useState('');
    const [uploadSegment, setUploadSegment] = useState('general');
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const data = await templateService.listTemplates();
            setTemplates(data);
        } catch (error) {
            console.error('Failed to fetch templates:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateOrUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingTemplate) {
                await templateService.updateTemplate(editingTemplate.id, {
                    name,
                    html: htmlContent
                });
                alert('Template updated successfully!');
            } else {
                await templateService.createTemplate({
                    name,
                    html: htmlContent
                });
                alert('Template created successfully!');
            }
            closeCreateModal();
            fetchTemplates();
        } catch (error) {
            console.error('Failed to save template:', error);
            alert('Failed to save template');
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadFile) {
            alert('Please select a file');
            return;
        }
        try {
            await templateService.uploadTemplate(uploadFile, uploadName, uploadSegment);
            alert('Template uploaded successfully!');
            closeUploadModal();
            fetchTemplates();
        } catch (error) {
            console.error('Failed to upload template:', error);
            alert('Failed to upload template');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this template?')) return;
        try {
            await templateService.deleteTemplate(id);
            fetchTemplates();
            alert('Template deleted successfully');
        } catch (error) {
            console.error('Failed to delete template:', error);
            alert('Failed to delete template');
        }
    };

    const openCreateModal = (template?: Template) => {
        if (template) {
            setEditingTemplate(template);
            setName(template.name);
            setHtmlContent(template.html || '');
        } else {
            setEditingTemplate(null);
            setName('');
            setHtmlContent('');
        }
        setIsCreateModalOpen(true);
    };

    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        setEditingTemplate(null);
        setName('');
        setHtmlContent('');
    };

    const closeUploadModal = () => {
        setIsUploadModalOpen(false);
        setUploadName('');
        setUploadSegment('general');
        setUploadFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const filteredTemplates = templates.filter(template =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.id.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar />

            <main className="flex-1 overflow-auto">
                <div className="p-8">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Templates</h1>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsUploadModalOpen(true)}
                                className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                            >
                                <Upload className="w-4 h-4" />
                                Upload ZIP
                            </button>
                            <button
                                onClick={() => openCreateModal()}
                                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                Create Template
                            </button>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="mb-6">
                        <div className="relative max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by name or ID..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Grid */}
                    {loading ? (
                        <div className="text-center py-12 text-gray-500">Loading templates...</div>
                    ) : filteredTemplates.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 bg-white rounded-lg border border-gray-200">
                            {searchQuery ? 'No templates found matching your search.' : 'No templates found. Create or upload one to get started!'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredTemplates.map((template) => (
                                <div key={template.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                                    <div
                                        className="h-40 bg-gray-100 flex items-center justify-center border-b border-gray-100 relative cursor-pointer"
                                        onClick={() => setPreviewTemplate(template)}
                                    >
                                        <FileCode className="w-12 h-12 text-gray-400" />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
                                            <Eye className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                                        </div>
                                    </div>
                                    <div className="p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-semibold text-gray-900 truncate flex-1" title={template.name}>
                                                {template.name}
                                            </h3>
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => navigate(`/campaigns?source_template_id=${template.id}`)}
                                                    className="p-1 text-gray-500 hover:text-green-600 rounded"
                                                    title="Use Template"
                                                >
                                                    <FileCode className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setPreviewTemplate(template)}
                                                    className="p-1 text-gray-500 hover:text-blue-600 rounded"
                                                    title="Preview"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => openCreateModal(template)}
                                                    className="p-1 text-gray-500 hover:text-blue-600 rounded"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(template.id)}
                                                    className="p-1 text-gray-500 hover:text-red-600 rounded"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            Created: {new Date(template.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* Preview Modal */}
            {previewTemplate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-4xl h-[90vh] flex flex-col shadow-2xl">
                        <div className="flex justify-between items-center p-4 border-b border-gray-200">
                            <h2 className="text-xl font-bold truncate">{previewTemplate.name}</h2>
                            <button onClick={() => setPreviewTemplate(null)} className="text-gray-500 hover:text-gray-700">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="flex-1 bg-gray-100 p-4 overflow-hidden">
                            <div className="bg-white w-full h-full rounded shadow-inner overflow-hidden">
                                <iframe
                                    srcDoc={previewTemplate.html || '<div style="padding: 20px; text-align: center; color: #666;">No HTML content available</div>'}
                                    title="Template Preview"
                                    className="w-full h-full border-0"
                                    sandbox="allow-same-origin"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Create/Edit Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl h-[80vh] flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">{editingTemplate ? 'Edit Template' : 'Create Template'}</h2>
                            <button onClick={closeCreateModal} className="text-gray-500 hover:text-gray-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateOrUpdate} className="flex-1 flex flex-col gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Template Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                                    placeholder="e.g., Monthly Newsletter"
                                />
                            </div>
                            <div className="flex-1 flex flex-col">
                                <label className="block text-sm font-medium text-gray-700 mb-1">HTML Content</label>
                                <textarea
                                    required
                                    value={htmlContent}
                                    onChange={(e) => setHtmlContent(e.target.value)}
                                    className="flex-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 font-mono text-sm"
                                    placeholder="<html><body><h1>Hello World</h1></body></html>"
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeCreateModal}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                                >
                                    {editingTemplate ? 'Save Changes' : 'Create Template'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {isUploadModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Upload Template (ZIP)</h2>
                            <button onClick={closeUploadModal} className="text-gray-500 hover:text-gray-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleUpload} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Template Name</label>
                                <input
                                    type="text"
                                    required
                                    value={uploadName}
                                    onChange={(e) => setUploadName(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Segment</label>
                                <input
                                    type="text"
                                    required
                                    value={uploadSegment}
                                    onChange={(e) => setUploadSegment(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ZIP File</label>
                                <input
                                    type="file"
                                    required
                                    accept=".zip"
                                    ref={fileInputRef}
                                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                                />
                                <p className="text-xs text-gray-500 mt-1">Must contain index.html and images.</p>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={closeUploadModal}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                                >
                                    Upload
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
