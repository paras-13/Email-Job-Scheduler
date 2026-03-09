import React from 'react';
import { format } from 'date-fns';
import type { Email } from '../types/email';

interface EmailDetailModalProps {
  email: Email | null;
  onClose: () => void;
  onCancel?: (emailId: number) => void;
}

const EmailDetailModal: React.FC<EmailDetailModalProps> = ({ email, onClose, onCancel }) => {
  if (!email) return null;

  const formatRecipients = (recipients: string[]) => {
    return recipients.join(', ');
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'PPP p'); // e.g., "December 25th, 2023 at 2:30 PM"
    }
    catch {
      return dateString;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SENT':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'FAILED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-gray-900">Email Details</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(email.status)}`}>
              {email.status}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Subject */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Subject</h3>
            <p className="text-gray-700 bg-gray-50 px-4 py-3 rounded-lg border">
              {email.subject}
            </p>
          </div>

          {/* Recipients */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Recipients</h3>
            <div className="flex flex-wrap gap-2">
              {email.recipients.map((recipient, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {recipient}
                </span>
              ))}
            </div>
          </div>

          {/* Scheduling Info */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Created</h3>
              <p className="text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
                {formatDate(email.createdAt)}
              </p>
            </div>

            {email.sendAt && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {email.status === 'SCHEDULED' ? 'Scheduled for' : 'Was scheduled for'}
                </h3>
                <p className="text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
                  {formatDate(email.sendAt)}
                </p>
              </div>
            )}

            {email.sentAt && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Sent</h3>
                <p className="text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
                  {formatDate(email.sentAt)}
                </p>
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Delay Between Emails</h3>
              <p className="text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
                {email.delaySeconds} seconds
              </p>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Hourly Limit</h3>
              <p className="text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
                {email.hourlyLimit} emails/hour
              </p>
            </div>
          </div>

          {/* Email Content */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Content</h3>
            <div
              className="bg-gray-50 border rounded-lg p-4 max-h-96 overflow-y-auto prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: email.bodyHtml }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            Email ID: {email.id}
          </div>

          <div className="flex gap-3">
            {email.status === 'SCHEDULED' && onCancel && (
              <button
                onClick={() => onCancel(email.id)}
                className="px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
              >
                Cancel Schedule
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailDetailModal;