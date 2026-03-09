export interface ComposeEmailRequest {
    senderId: number | null;
    recipients: string[];
    subject: string;
    bodyHtml: string;
    sendAt?: string;
    delaySeconds: number;
    hourlyLimit: number;
}

export interface EmailResponse {
    success: boolean;
    message: string;
    emailId?: number;
}

export interface Email {
    id: number;
    recipients: string[];
    subject: string;
    bodyHtml: string;
    sendAt: string;
    status: string;
    createdAt: string;
    completedAt?: string | null;
    sentAt?: string | null;
    delaySeconds?: number;
    hourlyLimit?: number;
}

export interface FetchEmailRequest {
    email: {
        id: number;
        senderId: number;
        subject: string;
        bodyHtml: string;
        sendAt: string;
        status: string;
        totalRecipients: number;
        sentCount: number | null;
        failedCount: number | null;
        createdAt: string;
        completedAt: string | null;
    }
    recipients: {
        emailId: number;
        recipientEmail: string;
        sentAt: string | null;
    }[]
}

