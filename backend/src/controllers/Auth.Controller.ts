import type { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma.js'
import axios from 'axios';
import type { GoogleUserDataRequest } from '../types/user.js';

export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { access_token } = req.body;

    if (!access_token) {
      return res.status(400).json({ message: 'Access token is required' })
    }

    // Fetch user info from Google using the access token
    let userInfoResponse
    try {
      userInfoResponse = await axios.get(
        `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${access_token}`
      )
    }
    catch (error) {
      return res.status(401).json({ message: 'Invalid access token' })
    }

    const googleUser: GoogleUserDataRequest = userInfoResponse.data
    // console.log(googleUser)
    // Check if user exists or create new user
    let user = await prisma.user.findUnique({
      where: { googleId: googleUser.sub }
    })

    if(!user) {
      user = await prisma.user.create({
        data: {
          googleId: googleUser.sub,
          email: googleUser.email,
          name: googleUser.name,
          avatar: googleUser.picture
        }
      })
    }
    else {
      // Update user info if it changed
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          name: googleUser.name,
          avatar: googleUser.picture
        }
      })
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    )

    // Return token and user info
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar
      }
    })
  }
  catch(error) {
    console.error('Google auth error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}