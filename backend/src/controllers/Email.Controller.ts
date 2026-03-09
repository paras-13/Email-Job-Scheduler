import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { emailQueue } from "../queues/email.queue.js";
import { EMAIL_DELAY, PARENT_EMAIL_STATE, RECIPIENT_EMAIL_STATE } from "../utils/constants.js";
import type { 
        ComposeEmailRequest, 
        DbParentEmailRequest, 
        ParentEmailRequest, 
        RecipientEmailRequest, 
        SendEmailPayload }  from "../types/email.js";

export const fetchEmails = async (req: Request, res: Response) => {
    const { id } = req.body;
    if(!id) {
        return res.status(400).json({ message: "sender id is required" });
    }

    try {
        const emailData = await prisma.email.findMany({
      where: { senderId: Number.parseInt(String(id), 10) },
      orderBy: { createdAt: "desc" },
        });
        res.status(200).json({ emailData });
  } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error in fetching email" });
    }
};

export const composeEmail = async (req: Request, res: Response) => {
    try {
        const emailData: ComposeEmailRequest = req.body;
        let delay=0;
        console.log(emailData)
        const sender = await prisma.user.findUnique({
            where: { id: emailData.senderId },
            select: { name: true, email: true }
        });

        if (!sender) {
            return res.status(404).json({
                success: false,
                message: "Sender not found"
            });
        }

        if(emailData.sendAt) {
            const scheduledDate = new Date(emailData.sendAt);
            const scheduledTime = scheduledDate.getTime();
            delay = scheduledTime - Date.now();
            if(delay < 0) {
                delay = 0;
            }
        }

        const email: ParentEmailRequest = {
            senderId: emailData.senderId,
            subject: emailData.subject.trim(),
            bodyHtml: emailData.bodyHtml,
            sendAt: delay ? new Date(emailData.sendAt as string) : new Date(),
            status: PARENT_EMAIL_STATE.PROCESSING,
            totalRecipients: emailData.recipients.length,
            createdAt: new Date()
        }

        // console.log(email);
        // Saving Parent email data to table Email
        const savedEmail: DbParentEmailRequest = await prisma.email.create({
            data: email
        });
        // console.log('Email saved to database with ID:', savedEmail.id);

        // Saving recipient data
        const createdRecipients: {id: number; recipientEmail: string}[] = await Promise.all(
            emailData.recipients.map((recipientEmail) => {
                const recipientDetail: RecipientEmailRequest = {
                    emailId: savedEmail.id,
                    recipientEmail,
                    status: RECIPIENT_EMAIL_STATE.SCHEDULED
                }
                return prisma.emailRecipient.create({
                    data: recipientDetail,
                    select: {
                        id: true,
                        recipientEmail: true
                    },
                });
            })
        );

        let emailDelay = emailData.delaySeconds === 0 ? EMAIL_DELAY : emailData.delaySeconds;

        await Promise.all(
            createdRecipients.map(async (recipient) => {
                const jobPayload: SendEmailPayload = {
                    parentEmailId: savedEmail.id,
                    recipientId: recipient.id,
                    fromName: sender.name,
                    fromEmail: sender.email,
                    recipient: recipient.recipientEmail,
                    subject: emailData.subject,
                    bodyHtml: emailData.bodyHtml,
                };

                delay += emailDelay;
                emailDelay += emailData.delaySeconds === 0 ? EMAIL_DELAY : emailData.delaySeconds;

                await emailQueue.add(`email-${savedEmail.id}-${recipient.id}`, jobPayload, {
                    delay,
                    attempts: 5,
                    backoff: {
                        type: "exponential",
                        delay: 2000,
                    },
                    removeOnComplete: true,
                    removeOnFail: true,
                });
            })
        );

        // if (delay > 0) {
        //     await emailQueue.add(`email-${savedEmail.id}`, jobPayload, {
        //         delay,
        //         removeOnComplete: true,
        //         removeOnFail: false
        //     });
        // } else {
        //     await sendEmail(jobPayload);
        // }

        const message = emailData.sendAt
            ? "Email scheduled successfully!"
            : "Email sent successfully!";

        // res.status(201).json({
        //     success: true,
        //     message,
        //     emailId: savedEmail.id
        // });
        res.status(200).json({success: true, message});
    }
    catch(error) {
        console.error('Email composition error:', error);
        res.status(500).json({
            success: false,
            message: "Failed to process email"
        });
    }
}
