import { useState, useEffect, useCallback } from 'react'
import { Plus, Settings, Eye, Send, Save, Sparkles, Loader2, Trash2, X, CheckCircle, AlertCircle, AlertTriangle, Filter } from 'lucide-react'
import { emailTemplateApi, emailAiApi } from '../../api/emailApi'

const EmailAutomation = ({ initialContext, onClearContext }) => {
  const [templates, setTemplates] = useState([])
  const [filteredTemplates, setFilteredTemplates] = useState([])
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [targetSegment, setTargetSegment] = useState('Sleeping Regulars')
  const [segmentFilter, setSegmentFilter] = useState('All Segments')
  const [emailSubject, setEmailSubject] = useState('We miss you! Come back with special rewards')
  const [templateStatus, setTemplateStatus] = useState('active')
  const [emailContent, setEmailContent] = useState(`Hi {Customer_Name},

We noticed it's been a while since your last visit. As one of our valued customers, we'd love to welcome you back.

Here's a special voucher just for you: COMEBACK20 for 20% off your next purchase.

Best regards,
The Team`)

  // UI States
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [previewData, setPreviewData] = useState({ subject: '', content: '' })
  const [notification, setNotification] = useState(null)

  const segments = [
    'All Segments',
    'Premium Loyalist',
    'Rising Stars',
    'Sleeping Regulars',
    'Price-Sensitive One-Timers',
  ]

  // Helper function for segment badge colors
  const getSegmentBadge = (segment) => {
    const colors = {
      'Premium Loyalist': 'bg-purple-100 text-purple-700 border-purple-200',
      'Rising Stars': 'bg-blue-100 text-blue-700 border-blue-200',
      'Sleeping Regulars': 'bg-orange-100 text-orange-700 border-orange-200',
      'Price-Sensitive One-Timers': 'bg-red-100 text-red-700 border-red-200',
    }
    return colors[segment] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }, [])

  const loadTemplates = useCallback(async () => {
    try {
      setLoading(true)
      const response = await emailTemplateApi.getAll()
      setTemplates(response.data || [])
      setFilteredTemplates(response.data || [])
    } catch (error) {
      console.error('Failed to load templates:', error)
      showNotification('Failed to load templates', 'error')
    } finally {
      setLoading(false)
    }
  }, [showNotification])

  // Load templates on mount
  useEffect(() => {
    loadTemplates()
  }, [loadTemplates])

  // Handle initial context from Early Warning
  useEffect(() => {
    if (initialContext && initialContext.fromChurnWarning) {
      setTargetSegment(initialContext.segment)
      setEmailSubject(`We miss you! Special offer inside`)
      setEmailContent(`Hi {Customer_Name},

We noticed it's been a while since your last visit. As one of our valued customers, we'd love to welcome you back with a special offer.

Here's an exclusive voucher code just for you: COMEBACK20 for 20% off your next purchase.

We've added exciting new products that we think you'll love!

Best regards,
The Team`)
      
      showNotification(`📧 Email template ready for ${initialContext.atRiskCount} at-risk customers`, 'info')
      
      // Clear context after handling
      if (onClearContext) {
        setTimeout(() => onClearContext(), 3000)
      }
    }
  }, [initialContext, onClearContext, showNotification])

  // Filter templates by segment
  useEffect(() => {
    if (segmentFilter === 'All Segments') {
      setFilteredTemplates(templates)
    } else {
      setFilteredTemplates(templates.filter(t => t.segmentId === segmentFilter))
    }
  }, [segmentFilter, templates])

  const handleTemplateClick = async (template) => {
    setSelectedTemplate(template)
    setTargetSegment(template.segmentId || 'Sleeping Regulars')
    setEmailSubject(template.subject || '')
    setEmailContent(template.body || '')
    setTemplateStatus(template.status || 'draft')
  }

  const handleCreateNew = () => {
    setSelectedTemplate(null)
    setTargetSegment('Sleeping Regulars')
    setEmailSubject('')
    setEmailContent('')
    setTemplateStatus('draft')
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      
      const segmentIdMap = {
        'Premium Loyalist': 'premium-loyalist',
        'Rising Stars': 'rising-stars',
        'Sleeping Regulars': 'sleeping-regulars',
        'Price-Sensitive One-Timers': 'price-sensitive-one-timers',
      }
      
      const templateData = {
        template_name: selectedTemplate?.templateName || `Template for ${targetSegment}`,
        subject: emailSubject,
        body: emailContent,
        segment_id: segmentIdMap[targetSegment] || 'sleeping-regulars',
        status: templateStatus,
      }

      if (selectedTemplate?.templateId) {
        // Update existing
        await emailTemplateApi.update(selectedTemplate.templateId, templateData)
        showNotification('Template updated successfully!', 'success')
      } else {
        // Create new
        const response = await emailTemplateApi.create(templateData)
        setSelectedTemplate(response.data)
        showNotification('Template created successfully!', 'success')
      }

      await loadTemplates()
    } catch (error) {
      console.error('Failed to save template:', error)
      showNotification('Failed to save template', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (templateId) => {
    if (!confirm('Are you sure you want to delete this template?')) return

    try {
      await emailTemplateApi.delete(templateId)
      showNotification('Template deleted successfully!', 'success')
      
      if (selectedTemplate?.templateId === templateId) {
        handleCreateNew()
      }
      
      await loadTemplates()
    } catch (error) {
      console.error('Failed to delete template:', error)
      showNotification('Failed to delete template', 'error')
    }
  }

  const handleImproveWithAI = async () => {
    try {
      setAiLoading(true)
      
      const response = await emailAiApi.improveContent({
        subject: emailSubject,
        content: emailContent,
        segment: targetSegment,
      })

      if (response.data) {
        setEmailSubject(response.data.improvedSubject || emailSubject)
        setEmailContent(response.data.improvedContent || emailContent)
        showNotification('Email improved with AI!', 'success')
      }
    } catch (error) {
      console.error('AI improvement failed:', error)
      
      // Check for specific error codes
      if (error.response?.data?.code === 'API_KEY_INVALID') {
        showNotification('⚠️ AI service unavailable: API key needs to be updated. Please contact administrator.', 'error')
      } else if (error.response?.status === 503) {
        showNotification('AI service temporarily unavailable. Please try again later.', 'error')
      } else {
        showNotification('AI improvement failed. Please try again.', 'error')
      }
    } finally {
      setAiLoading(false)
    }
  }

  const handlePreview = () => {
    // Replace variables with sample data
    const sampleData = {
      Customer_Name: 'John Doe',
      Last_Purchase: '2 months ago',
      Favorite_Product: 'iPhone 15 Pro',
      Discount_Code: 'SAVE20',
    }

    let previewSubject = emailSubject
    let previewContent = emailContent

    Object.keys(sampleData).forEach((key) => {
      const regex = new RegExp(`\\{${key}\\}`, 'g')
      previewSubject = previewSubject.replace(regex, sampleData[key])
      previewContent = previewContent.replace(regex, sampleData[key])
    })

    setPreviewData({ subject: previewSubject, content: previewContent })
    setShowPreview(true)
  }

  const getTemplateTitle = () => {
    if (selectedTemplate?.templateName) return selectedTemplate.templateName
    return 'New Template'
  }

  return (
    <div className="space-y-6">
      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-lg transition-all ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={() => setShowPreview(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Email Preview</h2>
              <button onClick={() => setShowPreview(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Subject</label>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="font-medium text-gray-900">{previewData.subject}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Content</label>
                <div className="p-6 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="whitespace-pre-wrap text-gray-900">{previewData.content}</div>
                </div>
              </div>

              <p className="text-xs text-gray-500 italic">
                * This preview uses sample data to replace variables
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Email Automation CMS</h1>
        <p className="text-gray-500 mt-1">Manage and customize your automated communication.</p>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left Side - Templates List */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Templates</h2>
            <button className="text-gray-400 hover:text-gray-600">
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* Segment Filter */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <label className="text-sm font-medium text-gray-700">Filter by Segment</label>
            </div>
            <select
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {segments.map((seg) => (
                <option key={seg} value={seg}>{seg}</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {segmentFilter === 'All Segments' 
                ? `${templates.length} total templates` 
                : `${filteredTemplates.length} template(s) for ${segmentFilter}`}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTemplates.map((template) => (
                <div key={template.templateId} className="relative group">
                  <button
                    onClick={() => handleTemplateClick(template)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      selectedTemplate?.templateId === template.templateId
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-transparent bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium text-gray-900 mb-2">{template.templateName}</div>
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-md border ${getSegmentBadge(template.segmentId)}`}>
                      {template.segmentId}
                    </span>
                  </button>
                  <button
                    onClick={() => handleDelete(template.templateId)}
                    className="absolute top-2 right-2 p-2 bg-white rounded-lg shadow-sm text-red-600 hover:text-red-700 hover:bg-red-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <button 
                onClick={handleCreateNew}
                className="w-full flex items-center justify-center gap-2 p-4 text-blue-600 hover:bg-blue-50 rounded-lg transition-all font-medium border-2 border-dashed border-gray-300 hover:border-blue-300"
              >
                <Plus className="w-5 h-5" />
                Create New Template
              </button>
            </div>
          )}
        </div>

        {/* Right Side - Email Editor */}
        <div className="col-span-2 bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Edit Template</h2>
              <p className="text-sm text-gray-500">Editing: {getTemplateTitle()}</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={handlePreview}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-all font-medium"
              >
                <Eye className="w-4 h-4" />
                Preview
              </button>
              <button 
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-all font-medium"
                disabled
              >
                <Send className="w-4 h-4" />
                Test
              </button>
              <button 
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-5">
            {/* Target Segment */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                Target Segment
              </label>
              <select
                value={targetSegment}
                onChange={(e) => setTargetSegment(e.target.value)}
                disabled={!!selectedTemplate}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-600"
              >
                {segments.filter(seg => seg !== 'All Segments').map((segment) => (
                  <option key={segment} value={segment}>
                    {segment}
                  </option>
                ))}
              </select>
              {selectedTemplate && (
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Segment is locked for existing templates
                </p>
              )}
            </div>

            {/* Email Subject */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                Email Subject
              </label>
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900"
                placeholder="Enter email subject"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                Status
              </label>
              <select
                value={templateStatus}
                onChange={(e) => setTemplateStatus(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {/* Email Content */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                Content (AI Assisted)
              </label>
              <div className="relative">
                <textarea
                  value={emailContent}
                  onChange={(e) => setEmailContent(e.target.value)}
                  rows={12}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 font-mono text-sm resize-none"
                  placeholder="Enter email content..."
                />
                <button 
                  onClick={handleImproveWithAI}
                  disabled={aiLoading}
                  className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Improving...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Improve with AI
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Available variables: {'{Customer_Name}'}, {'{Last_Purchase}'}, {'{Favorite_Product}'}, {'{Discount_Code}'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmailAutomation
