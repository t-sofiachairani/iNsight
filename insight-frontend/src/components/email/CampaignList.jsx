// src/components/email/CampaignList.jsx
/**
 * Campaign List Component
 * Display email campaigns with metrics
 */

import { useState, useEffect } from 'react';
import { emailCampaignApi } from '../../api/emailApi';
import { Calendar, TrendingUp, Eye, MousePointerClick, Mail } from 'lucide-react';

function CampaignList() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, draft, scheduled, sending, sent

  useEffect(() => {
    fetchCampaigns();
  }, [filter]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { status: filter } : {};
      const data = await emailCampaignApi.getAll(params);
      setCampaigns(data.campaigns || []);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-700',
      scheduled: 'bg-blue-100 text-blue-700',
      sending: 'bg-yellow-100 text-yellow-700',
      sent: 'bg-green-100 text-green-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPercentage = (value) => {
    return value ? `${value.toFixed(2)}%` : '0.00%';
  };

  const formatNumber = (value) => {
    return value ? value.toLocaleString('id-ID') : '0';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Buttons */}
      <div className="flex gap-2">
        {['all', 'draft', 'scheduled', 'sending', 'sent'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Campaigns Grid */}
      {campaigns.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No campaigns found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {campaigns.map((campaign) => (
            <div
              key={campaign.campaignId}
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {campaign.campaignName}
                  </h3>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <span>Template: {campaign.templateId}</span>
                    <span>•</span>
                    <span>Segment: {campaign.segmentId || 'All'}</span>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                    campaign.status
                  )}`}
                >
                  {campaign.status}
                </span>
              </div>

              {/* Dates */}
              <div className="flex items-center gap-6 text-sm text-gray-600 mb-4">
                {campaign.scheduledAt && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Scheduled: {formatDate(campaign.scheduledAt)}</span>
                  </div>
                )}
                {campaign.sentAt && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Sent: {formatDate(campaign.sentAt)}</span>
                  </div>
                )}
              </div>

              {/* Metrics - Only show for sent campaigns */}
              {campaign.status === 'sent' && campaign.totalSent > 0 && (
                <div className="border-t pt-4">
                  <div className="grid grid-cols-4 gap-4">
                    {/* Total Sent */}
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Mail className="w-4 h-4 text-blue-600" />
                        <span className="text-xs text-blue-600 font-medium">
                          Total Sent
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-blue-900">
                        {formatNumber(campaign.totalSent)}
                      </p>
                    </div>

                    {/* Total Delivered */}
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-xs text-green-600 font-medium">
                          Delivered
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-green-900">
                        {formatNumber(campaign.totalDelivered)}
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        {campaign.totalSent > 0
                          ? `${((campaign.totalDelivered / campaign.totalSent) * 100).toFixed(1)}%`
                          : '0%'}
                      </p>
                    </div>

                    {/* Open Rate */}
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Eye className="w-4 h-4 text-purple-600" />
                        <span className="text-xs text-purple-600 font-medium">
                          Open Rate
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-purple-900">
                        {formatPercentage(campaign.openRate)}
                      </p>
                      <p className="text-xs text-purple-600 mt-1">
                        {formatNumber(campaign.totalOpened)} opened
                      </p>
                    </div>

                    {/* Click Rate */}
                    <div className="bg-orange-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <MousePointerClick className="w-4 h-4 text-orange-600" />
                        <span className="text-xs text-orange-600 font-medium">
                          Click Rate
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-orange-900">
                        {formatPercentage(campaign.clickRate)}
                      </p>
                      <p className="text-xs text-orange-600 mt-1">
                        {formatNumber(campaign.totalClicked)} clicked
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Metrics placeholder for non-sent campaigns */}
              {campaign.status !== 'sent' && (
                <div className="border-t pt-4">
                  <p className="text-sm text-gray-500 text-center">
                    Metrics will be available after campaign is sent
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CampaignList;
