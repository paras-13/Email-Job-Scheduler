import apiClient from "../axios"
import type { ComposeEmailRequest, Email, EmailResponse } from "../types/email"

export const composeEmail = async (emailData: ComposeEmailRequest): Promise<EmailResponse> => {
    console.log('Sending email data:', emailData);
    const response = await apiClient.post('/email/compose', emailData);
    return response.data;
}

// Future APIs for managing emails
export const getEmails = async (id: number):Promise<{data: Email[]}> => {
    const response = await apiClient.post('/email/fetch', {id});
    return response.data;
}

export const getEmailById = async (id: number) => {
    const response = await apiClient.get(`/email/${id}`);
    return response.data;
}

export const cancelScheduledEmail = async (id: number) => {
    const response = await apiClient.patch(`/email/${id}/cancel`);
    return response.data;
}
