import React from 'react';
import { format } from 'date-fns';
import type { Email } from '../types/email';

interface EmailCardProps {
  email: Email;
  onClick?: (email: Email) => void;
  onCancel?: (emailId: number) => void;
}

const EmailCard: React.FC<EmailCardProps> = ({ email, onClick, onCancel }) => {
  const formatRecipients = (recipients: string[]) => {
    if (recipients.length <= 3) {
      return recipients.join(', ');
    }
    return `${recipients.slice(0, 3).join(', ')} +${recipients.length - 3} more`;
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy hh:mm a');
    } catch {
      return dateString;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SENT':
        return 'bg-green-100 text-green-800';
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleClick = () => {
    if (onClick) {
      onClick(email);
    }
  };

  return (
    <div
      className={`bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:border-blue-300' : ''
      }`}
      onClick={handleClick}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-1">
            {email.subject}
          </h3>
          <p className="text-sm text-gray-600 mb-2">
            To: {formatRecipients(email.recipients)}
          </p>
        </div>
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(email.status)}`}>
          {email.status}
        </div>
      </div>

      <div className="text-sm text-gray-500 space-y-1">
        <div className="flex justify-between">
          <span>Created: {formatDate(email.createdAt)}</span>
          {email.status === 'SENT' && email.sentAt && (
            <span>Sent: {formatDate(email.sentAt)}</span>
          )}
          {email.status === 'SCHEDULED' && email.sendAt && (
            <span>Scheduled: {formatDate(email.sendAt)}</span>
          )}
        </div>

        <div className="flex justify-between text-xs">
          <span>Delay: {email.delaySeconds}s</span>
          <span>Limit: {email.hourlyLimit}/hour</span>
        </div>
      </div>

      {email.status === 'SCHEDULED' && onCancel && (
        <div className="mt-3 pt-3 border-t">
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevent card click
              onCancel(email.id);
            }}
            className="text-red-600 hover:text-red-800 text-sm font-medium hover:bg-red-50 px-3 py-1 rounded"
          >
            Cancel Schedule
          </button>
        </div>
      )}
    </div>
  );
};

export default EmailCard;