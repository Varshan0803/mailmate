import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sidebar } from '../Dashboard/components/Sidebar';
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, X, Image } from 'lucide-react';
import { campaignService } from '../../services/campaigns';
import { templateService } from '../../services/templates';
import { contactService } from '../../services/contacts';

function Campaign() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const sourceTemplateId = searchParams.get('source_template_id');

    const [content, setContent] = useState('');
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [senderName, setSenderName] = useState('');
    const [replyTo, setReplyTo] = useState('reply@example.com');
    const [segment, setSegment] = useState('All Contacts');
    const [schedule, setSchedule] = useState('');
    const [loading, setLoading] = useState(false);
    const [segments, setSegments] = useState<{ segment: string; count: number }[]>([]);

    // Test Email State
    const [isTestEmailModalOpen, setIsTestEmailModalOpen] = useState(false);
    const [testEmail, setTestEmail] = useState('');

    // Debug State
    const [isDebugModalOpen, setIsDebugModalOpen] = useState(false);

    const editorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (sourceTemplateId) {
            loadTemplate(sourceTemplateId);
        }
        fetchSegments();
    }, [sourceTemplateId]);

    const fetchSegments = async () => {
        try {
            const data = await contactService.getSegments();
            setSegments(data);
        } catch (error) {
            console.error('Failed to fetch segments:', error);
        }
    };

    const loadTemplate = async (id: string) => {
        try {
            setLoading(true);
            const template = await templateService.getTemplate(id);
            if (template) {
                setContent(template.html || '');
                if (editorRef.current) {
                    editorRef.current.innerHTML = template.html || '';
                }
                // Optional: Pre-fill title if empty
                if (!title) setTitle(`Campaign from ${template.name}`);
            }
        } catch (error) {
            console.error('Failed to load template:', error);
            alert('Failed to load template. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleExecCommand = (command: string, value: string = '') => {
        document.execCommand(command, false, value);
        if (editorRef.current) {
            setContent(editorRef.current.innerHTML);
        }
    };

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        console.log("File selected:", file);
        if (!file) return;

        try {
            console.log("Uploading image...");
            const url = await campaignService.uploadImage(file);
            console.log("Image uploaded, URL:", url);

            // Restore focus to editor before inserting
            if (editorRef.current) {
                editorRef.current.focus();
            }
            // Execute command with a slight delay to ensure focus is registered if needed, though usually direct call works
            document.execCommand('insertImage', false, url);
        } catch (error) {
            console.error('Failed to upload image:', error);
            alert('Failed to upload image: ' + (error as any).message);
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleSave = async () => {
        if (!title || !subject) {
            alert('Please enter title and subject');
            return;
        }
        setLoading(true);
        try {
            await campaignService.createCampaign({
                title: title,
                subject: subject,
                sender_name: senderName,
                reply_to: replyTo,
                audience_id: segment,
                content: content,
                schedule_time: schedule ? new Date(schedule).toISOString() : null,
                status: 'Draft'
            });
            alert('Campaign saved successfully!');
            navigate('/dashboard');
        } catch (error) {
            console.error('Failed to save campaign:', error);
            alert('Failed to save campaign');
        } finally {
            setLoading(false);
        }
    };

    const handleSendNow = async () => {
        if (!title || !subject) {
            alert('Please enter title and subject');
            return;
        }
        if (!confirm('Are you sure you want to send this campaign now?')) return;

        setLoading(true);
        try {
            await campaignService.createCampaign({
                title: title,
                subject: subject,
                sender_name: senderName,
                reply_to: replyTo,
                audience_id: segment,
                content: content,
                schedule_time: new Date().toISOString(),
                status: 'Pending'
            });

            alert('Campaign sent successfully!');
            navigate('/dashboard');
        } catch (error) {
            console.error('Failed to send campaign:', error);
            alert('Failed to send campaign');
        } finally {
            setLoading(false);
        }
    };

    const handleSchedule = async () => {
        if (!title || !subject) {
            alert('Please enter title and subject');
            return;
        }
        if (!schedule) {
            alert('Please select a schedule time');
            return;
        }

        setLoading(true);
        try {
            // 1. Create campaign as draft first
            const campaign = await campaignService.createCampaign({
                title: title,
                subject: subject,
                sender_name: senderName,
                reply_to: replyTo,
                audience_id: segment,
                content: content,
                status: 'Draft'
            });

            // 2. Schedule it
            await campaignService.scheduleCampaign(campaign.id, new Date(schedule).toISOString());

            alert('Campaign scheduled successfully!');
            navigate('/dashboard');
        } catch (error) {
            console.error('Failed to schedule campaign:', error);
            alert('Failed to schedule campaign');
        } finally {
            setLoading(false);
        }
    };

    const handleTestEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!testEmail) return;

        try {
            await campaignService.sendTestEmail(testEmail, subject || 'Test Email', content);
            alert(`Test email sent to ${testEmail}`);
            setIsTestEmailModalOpen(false);
            setTestEmail('');
        } catch (error) {
            console.error('Failed to send test email:', error);
            alert('Failed to send test email');
        }
    };

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar />

            <main className="flex-1 overflow-auto">
                <div className="p-8">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-gray-900 font-bold text-3xl">Create Campaign</h1>
                        <div className="flex gap-3">
                            <button
                                onClick={() => alert("Import from Figma coming soon!")}
                                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Import Figma
                            </button>
                            <button
                                onClick={() => setIsDebugModalOpen(true)}
                                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Debug
                            </button>
                            <button
                                onClick={() => setIsTestEmailModalOpen(true)}
                                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Test Email
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Save'}
                            </button>
                            <button
                                onClick={schedule ? handleSchedule : handleSendNow}
                                disabled={loading}
                                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
                            >
                                {schedule ? 'Schedule Campaign' : 'Send Now'}
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column - Email Editor */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
                                <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                                    <h2 className="font-semibold text-gray-900">Email Content</h2>
                                </div>

                                {/* Editor Toolbar */}
                                <div className="p-2 border-b border-gray-200 flex flex-wrap gap-1 bg-white">
                                    <button onClick={() => handleExecCommand('bold')} className="p-2 text-gray-600 hover:bg-gray-100 rounded" title="Bold">
                                        <Bold className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleExecCommand('italic')} className="p-2 text-gray-600 hover:bg-gray-100 rounded" title="Italic">
                                        <Italic className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleExecCommand('underline')} className="p-2 text-gray-600 hover:bg-gray-100 rounded" title="Underline">
                                        <Underline className="w-4 h-4" />
                                    </button>
                                    <div className="w-px h-6 bg-gray-200 mx-1 self-center"></div>
                                    <button onClick={() => handleExecCommand('justifyLeft')} className="p-2 text-gray-600 hover:bg-gray-100 rounded" title="Align Left">
                                        <AlignLeft className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleExecCommand('justifyCenter')} className="p-2 text-gray-600 hover:bg-gray-100 rounded" title="Align Center">
                                        <AlignCenter className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleExecCommand('justifyRight')} className="p-2 text-gray-600 hover:bg-gray-100 rounded" title="Align Right">
                                        <AlignRight className="w-4 h-4" />
                                    </button>
                                    <div className="w-px h-6 bg-gray-200 mx-1 self-center"></div>
                                    <button
                                        onClick={() => {
                                            console.log("Image button clicked");
                                            fileInputRef.current?.click();
                                        }}
                                        className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                                        title="Insert Image"
                                    >
                                        <Image className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Editor Content Area */}
                                <div className="flex-1 p-4 bg-white overflow-auto">
                                    <div
                                        ref={editorRef}
                                        contentEditable
                                        className="w-full h-full outline-none text-gray-700 prose max-w-none"
                                        onInput={(e) => setContent(e.currentTarget.innerHTML)}
                                        style={{ minHeight: '100%' }}
                                    ></div>
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                />
                            </div>
                        </div>

                        {/* Right Column - Campaign Details */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                                <h2 className="font-semibold text-gray-900 mb-6">Campaign Details</h2>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Campaign Title
                                        </label>
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="e.g. November Newsletter"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Subject Line
                                        </label>
                                        <input
                                            type="text"
                                            value={subject}
                                            onChange={(e) => setSubject(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="What your subscribers will see"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Sender Name
                                        </label>
                                        <input
                                            type="text"
                                            value={senderName}
                                            onChange={(e) => setSenderName(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="e.g. John from MailMate"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Reply-To Email
                                        </label>
                                        <input
                                            type="email"
                                            value={replyTo}
                                            onChange={(e) => setReplyTo(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Audience
                                        </label>
                                        <select
                                            value={segment}
                                            onChange={(e) => setSegment(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                                        >
                                            <option value="All Contacts">All Contacts</option>
                                            {segments.map((s) => (
                                                <option key={s.segment} value={s.segment}>
                                                    {s.segment}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Schedule
                                        </label>
                                        <input
                                            type="datetime-local"
                                            value={schedule}
                                            onChange={(e) => setSchedule(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Test Email Modal */}
            {isTestEmailModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Send Test Email</h2>
                            <button onClick={() => setIsTestEmailModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleTestEmail} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Recipient Email</label>
                                <input
                                    type="email"
                                    required
                                    value={testEmail}
                                    onChange={(e) => setTestEmail(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                                    placeholder="you@example.com"
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsTestEmailModalOpen(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                                >
                                    Send Test
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Debug Modal */}
            {isDebugModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl h-[80vh] flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">HTML Debug</h2>
                            <button onClick={() => setIsDebugModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="flex-1 bg-gray-100 p-4 rounded overflow-auto font-mono text-sm">
                            {content || 'No content yet...'}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Campaign;
