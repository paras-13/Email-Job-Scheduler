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
    sendAt?: string;
    delaySeconds: number;
    hourlyLimit: number;
    sentAt?: string,
    status: EmailStatus;
}

export type EmailStatus = 'SCHEDULED' | 'SENT';
