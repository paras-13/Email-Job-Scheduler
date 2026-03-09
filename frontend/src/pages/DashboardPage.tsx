import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Profile from '../components/Layout/Profile';
import SideTab from '../components/Layout/SideTab';
import EmailCard from '../components/EmailCard';
import EmailDetailModal from '../components/EmailDetailModal';
import type { Email } from '../types/email';
import { getEmails } from '../api/email.api';
import { toast } from 'react-toastify';

type TabType = 'scheduled' | 'sent';

const DashboardPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<TabType>('scheduled');
    const [emails, setEmails] = useState<Email[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
    const [showModal, setShowModal] = useState(false);

    const handleComposeEmail = () => {
        navigate('/compose-email');
    };

    const handleTabChange = (tab: TabType) => {
        setActiveTab(tab);
    };

    const handleEmailClick = (email: Email) => {
        setSelectedEmail(email);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedEmail(null);
    };

    const handleCancelEmail = async (emailId: number) => {
        toast.info('Cancel email functionality will be implemented with job queue');
        setShowModal(false);
    };

    useEffect(() => {
        const fetchEmails = async() => {
            setLoading(true);
            try {
                const response = await getEmails(user.id);
                console.log('Email response:', response);
                setEmails(response.emailData || []);
            }
            catch(err) {
                console.error('Error loading emails:', err);
                toast.error("Error Loading Emails");
                setEmails([]);
            }
            finally {
                setLoading(false);
            }
        };
        fetchEmails();
    }, [user.id]);

    // Calculate counts for SideTab
    const scheduledCount = emails.filter(email => email.status === 'SCHEDULED').length;
    const sentCount = emails.filter(email => email.status === 'SENT').length;

    // Filter emails based on active tab
    const filteredEmails = emails.filter(email =>
        email.status.toLowerCase() === activeTab
    );

    return (
        <div className="relative">
            {/* Left Sidebar */}
            <div className="absolute left-0 top-0 h-screen w-80 border-r border-gray-200">
                <Profile name={user.name} email={user.email} avatar={user.avatar}/>
                <Button
                    onClick={handleComposeEmail}
                    className="bg-white border-2 border-green-600 w-80 mx-2 text-green-600 hover:bg-green-50 cursor-pointer hover:font-bold"
                >
                    Compose
                </Button>
                <SideTab
                    activeTab={activeTab}
                    counts={{scheduled: scheduledCount, sent: sentCount}}
                    onTabChange={handleTabChange}
                />
            </div>

            {/* Right Content Area */}
            <div className="absolute left-80 top-0 p-6 w-full h-screen overflow-y-auto">
                <div className="max-w-4xl">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 capitalize">
                            {activeTab} Emails ({filteredEmails.length})
                        </h1>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Refresh
                        </button>
                    </div>

                    {/* Content */}
                    {loading ? (
                        <div className="flex justify-center items-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <span className="ml-3 text-gray-600">Loading emails...</span>
                        </div>
                    ) : filteredEmails.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-gray-400 text-6xl mb-4">📧</div>
                            <h3 className="text-xl font-semibold text-gray-600 mb-2">
                                No {activeTab} emails
                            </h3>
                            <p className="text-gray-500">
                                {activeTab === 'scheduled'
                                    ? 'Schedule some emails to see them here.'
                                    : 'Sent emails will appear here once they are processed.'
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredEmails.map(email => (
                                <EmailCard
                                    key={email.id}
                                    email={email}
                                    onClick={handleEmailClick}
                                    onCancel={activeTab === 'scheduled' ? handleCancelEmail : undefined}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Email Detail Modal */}
            {showModal && selectedEmail && (
                <EmailDetailModal
                    email={selectedEmail}
                    onClose={handleCloseModal}
                    onCancel={selectedEmail.status === 'SCHEDULED' ? handleCancelEmail : undefined}
                />
            )}
        </div>
    );
}

export default DashboardPage;