import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Profile from '../components/Layout/Profile';
import SideTab from '../components/Layout/SideTab';
import EmailCard from '../components/EmailCard';
import EmailDetailModal from '../components/EmailDetailModal';
import type { Email, FetchEmailRequest } from '../types/email';
import { getEmails } from '../api/email.api';
import { toast } from 'react-toastify';
import { EMAIL_STATE } from '../utils/constants';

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


    useEffect(() => {
        const fetchEmails = async() => {
            setLoading(true);
            try {
                const response: FetchEmailRequest[] = await getEmails(user.id);
                const parsedEmails: Email[] = response.map((item) => ({
                    id: item.email.id,
                    subject: item.email.subject,
                    bodyHtml: item.email.bodyHtml,
                    sendAt: item.email.sendAt,
                    status: item.email.status,
                    createdAt: item.email.createdAt,
                    completedAt: item.email.completedAt,
                    sentAt: item.email.completedAt,
                    recipients: item.recipients.map((r) => r.recipientEmail),
                }));

                setEmails(parsedEmails);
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

    const scheduledCount = emails.filter((mail) => mail.status === EMAIL_STATE.PROCESSING).length;
    const sentCount = emails.filter((mail) => mail.status === EMAIL_STATE.COMPLETED).length;

    const filteredEmails = emails.filter((mail) => (
        activeTab === 'scheduled'
            ? mail.status === EMAIL_STATE.PROCESSING
            : mail.status === EMAIL_STATE.COMPLETED
    ));

    return (
        <div className="relative">

            {/* Left Sidebar */}
            <div className="absolute left-0 top-0 h-screen w-80 border-r border-gray-200">
                {/* Profile UI Componenet */ }
                <Profile name={user.name} email={user.email} avatar={user.avatar}/>

                {/* Compose Button */}
                <Button
                    onClick={handleComposeEmail}
                    className="bg-white border-2 border-green-600 w-80 mx-2 text-green-600 hover:bg-green-50 cursor-pointer hover:font-bold"
                >
                    Compose
                </Button>
                {/* SideTab UI componenet */}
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
                />
            )}
        </div>
    );
}
export default DashboardPage;
