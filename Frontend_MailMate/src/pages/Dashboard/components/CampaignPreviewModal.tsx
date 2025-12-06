import { X } from 'lucide-react';

interface CampaignPreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    content: string;
}

export function CampaignPreviewModal({ isOpen, onClose, title, content }: CampaignPreviewModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-4xl h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{title}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex-1 bg-gray-100 p-4 rounded overflow-auto border border-gray-200">
                    <div
                        className="prose max-w-none bg-white p-8 min-h-full shadow-sm"
                        dangerouslySetInnerHTML={{ __html: content }}
                    />
                </div>
            </div>
        </div>
    );
}
