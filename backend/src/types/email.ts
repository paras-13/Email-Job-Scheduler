export interface ComposeEmailRequest {
    senderId: number;
    recipients: string[];
    subject: string;
    bodyHtml: string;
    sendAt?: string;
    delaySeconds: number;
    hourlyLimit?: number;
}

export interface ParentEmailRequest {
    senderId: number;
    subject: string;
    bodyHtml: string;
    sendAt: Date;
    status: string;
    totalRecipients: number;
    createdAt: Date;
}

export interface RecipientEmailRequest {
    emailId: number;
    recipientEmail: string;
    status: string;
}


export interface DbParentEmailRequest {
    id: number;
    senderId: number;
    subject: string;
    bodyHtml: string;
    sendAt: Date;
    status: string;
    totalRecipients: number;
    sentCount: number | null;
    failedCount: number | null;
    createdAt: Date;
    completedAt: Date | null;
}

export interface DbRecipientEmailRequest {
    id: number;
    emailId: number;
    recipientEmail: string;
    status: string;
    attemptCount: number;
    sentAt?: Date | null;
}


export interface SendEmailPayload {
    parentEmailId: number;
    recipientId: number;
    fromName: string;
    fromEmail: string;
    recipient: string;
    subject: string;
    bodyHtml: string;
}

export interface FetchEmailResponse {
    email: DbParentEmailRequest,
    recipients: {
        emailId: number;
        recipientEmail: string;
        sentAt: Date | null;
    }[]
}