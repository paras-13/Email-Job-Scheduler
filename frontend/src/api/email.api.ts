import apiClient from "../axios"
import type { ComposeEmailRequest, EmailResponse, FetchEmailRequest } from "../types/email"

export const composeEmail = async (emailData: ComposeEmailRequest): Promise<EmailResponse> => {
    console.log('Sending email data:', emailData);
    const response = await apiClient.post('/email/compose', emailData);
    return response.data;
}

export const getEmails = async (id: number):Promise<FetchEmailRequest[]> => {
    const response = await apiClient.post('/email/fetch', {id});
    return response.data.data;
}
