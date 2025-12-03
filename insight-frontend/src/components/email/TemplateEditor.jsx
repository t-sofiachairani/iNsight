// src/components/email/TemplateEditor.jsx
/**
 * Template Editor Component
 * Create and edit email templates
 */

import { useState, useEffect } from 'react';
import { emailTemplateApi } from '../../api/emailApi';
import { Save, X } from 'lucide-react';

function TemplateEditor({ template, onSave }) {
  const [formData, setFormData] = useState({
    template_name: '',
    subject: '',
    body: '',
    segment_id: '',
    status: 'draft',
    created_by: 'admin',
    tags: [],
  });

  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (template) {
      setFormData({
        template_name: template.templateName || '',
        subject: template.subject || '',
        body: template.body || '',
        segment_id: template.segmentId || '',
        status: template.status || 'draft',
        created_by: template.createdBy || 'admin',
        tags: template.tags || [],
      });
    }
  }, [template]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.template_name || !formData.subject || !formData.body) {
      alert('Mohon isi semua field yang diperlukan');
      return;
    }

    try {
      setLoading(true);

      if (template) {
        // Update existing template
        console.log('Updating template:', template.templateId);
        const result = await emailTemplateApi.update(template.templateId, formData);
        console.log('Update result:', result);
        alert('Template berhasil diupdate!');
      } else {
        // Create new template
        console.log('Creating new template');
        const result = await emailTemplateApi.create(formData);
        console.log('Create result:', result);
        alert('Template berhasil dibuat!');
      }

      // Call onSave callback to refresh list and clear form
      if (onSave) {
        onSave();
      }

      // Reset form if creating new
      if (!template) {
        setFormData({
          template_name: '',
          subject: '',
          body: '',
          segment_id: '',
          status: 'draft',
          created_by: 'admin',
          tags: [],
        });
      }
    } catch (error) {
      console.error('Error saving template:', error);
      alert(`Gagal menyimpan template: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      template_name: '',
      subject: '',
      body: '',
      segment_id: '',
      status: 'draft',
      created_by: 'admin',
      tags: [],
    });
    onSave();
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">
        {template ? 'Edit Template' : 'Create New Template'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Template Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Template Name *
          </label>
          <input
            type="text"
            name="template_name"
            value={formData.template_name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Welcome Email - Premium Loyalist"
            required
          />
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Subject *
          </label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Use {{customer_name}} for personalization"
            required
          />
        </div>

        {/* Body */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Body (HTML) *
          </label>
          <textarea
            name="body"
            value={formData.body}
            onChange={handleChange}
            rows={10}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            placeholder="<h1>Halo {{customer_name}},</h1>..."
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Available variables: {'{{customer_name}}'}, {'{{segment_name}}'}, {'{{recency}}'}, {'{{frequency}}'}, {'{{monetary}}'}
          </p>
        </div>

        {/* Segment */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target Segment
          </label>
          <select
            name="segment_id"
            value={formData.segment_id}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Segments</option>
            <option value="premium-loyalist">Premium Loyalist</option>
            <option value="rising-stars">Rising Stars</option>
            <option value="sleeping-regulars">Sleeping Regulars</option>
            <option value="price-sensitive-one-timers">Price-Sensitive One-Timers</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Add tag and press Enter"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm flex items-center gap-2"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-blue-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-5 h-5" />
            {loading ? 'Saving...' : template ? 'Update Template' : 'Create Template'}
          </button>
          {template && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default TemplateEditor;
