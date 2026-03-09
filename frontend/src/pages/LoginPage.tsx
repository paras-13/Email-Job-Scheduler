import { useGoogleLogin } from "@react-oauth/google"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import { FcGoogle } from 'react-icons/fc'
import apiClient from "../axios"
import { useAuth } from "../context/AuthContext"
import type { AuthResponse } from "../types/auth"
import type { AxiosError } from "axios"

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        setError('');
        const response = await apiClient.post<AuthResponse>('/auth/google', {
          access_token: tokenResponse.access_token
        });
        login(response.data.token, response.data.user);
        navigate('/dashboard');
      }
      catch(err: unknown) {
        const error = err as AxiosError<{ message: string }>;
        setError(error.response?.data?.message || 'Failed to login with Google');
      }
      finally {
        setLoading(false);
      }
    },
    onError: (error) => {
      console.error('Google OAuth Error:', {
        error,
        type: typeof error,
        keys: error ? Object.keys(error) : null,
        errorString: error?.toString()
      });
      
      setError('Google login failed. Please try again.');
    },
    onNonOAuthError: (error) => {
      console.error('Non-OAuth Error:', error);
    }
  });

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white w-1/4 rounded-2xl shadow p-8">
        <h2 className="text-2xl font-semibold text-center mb-6">Login</h2>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}
        
        <Button 
          onClick={() => handleGoogleLogin()} 
          disabled={loading}
          className="w-full bg-green-200 text-black flex items-center justify-center gap-2 hover:bg-green-100 disabled:opacity-50"
        >
          <FcGoogle className="text-xl" /> 
          <span>{loading ? 'Logging in...' : 'Login with Google'}</span>
        </Button>

        <div className="text-center text-gray-400 text-sm mb-4">
          <div className="flex items-center w-full my-4">
            <hr className="flex-1 border-gray-300" />
            <span className="px-4 text-gray-500 text-sm">or sign up through email</span>
            <hr className="flex-1 border-gray-300" />
          </div>
        </div>

        <form className="space-y-3">
          <Input placeholder="Email ID" />
          <Input placeholder="Password" type="password" />

          <Button type="submit" className="w-full bg-green-600 text-white">
            Login
          </Button>
        </form>
      </div>
    </div>
  )
}