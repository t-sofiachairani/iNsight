// src/components/email/EmailCMSPage.jsx
/**
 * Email CMS Main Page
 * Container for email template and campaign management
 */

import { useState } from 'react';
import TemplateList from './TemplateList';
import TemplateEditor from './TemplateEditor';
import CampaignList from './CampaignList';
import { Mail, FileText, Send } from 'lucide-react';

function EmailCMSPage() {
  const [activeTab, setActiveTab] = useState('templates');
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTemplateSaved = () => {
    setEditingTemplate(null);
    setRefreshKey(prev => prev + 1); // Trigger refresh
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Mail className="w-8 h-8 text-blue-600" />
          Email CMS
        </h1>
        <p className="text-gray-600 mt-2">
          Kelola email templates dan campaigns untuk customer segmentation
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('templates')}
            className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'templates'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText className="w-5 h-5" />
            Email Templates
          </button>
          <button
            onClick={() => setActiveTab('campaigns')}
            className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'campaigns'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Send className="w-5 h-5" />
            Campaigns
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {activeTab === 'templates' && (
          <>
            <div className="lg:col-span-2">
              <TemplateList key={refreshKey} onEdit={setEditingTemplate} />
            </div>
            <div>
              <TemplateEditor template={editingTemplate} onSave={handleTemplateSaved} />
            </div>
          </>
        )}

        {activeTab === 'campaigns' && (
          <div className="lg:col-span-3">
            <CampaignList />
          </div>
        )}
      </div>
    </div>
  );
}

export default EmailCMSPage;
