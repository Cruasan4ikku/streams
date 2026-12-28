import React, { useState } from 'react';
import { User, UserRole, AuthProvider } from '../../types';
import { ApiService } from '../../services/api';
import { Button } from '../ui/Button';
import { Mail, Lock, ShieldCheck } from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [wantsAdmin, setWantsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        if (isRegister) {
            // Derive name from email
            const derivedName = email.split('@')[0];
            const role = wantsAdmin ? UserRole.ADMIN : UserRole.USER;
            const newUser = await ApiService.register(derivedName, email, password, role);
            onLogin(newUser);
        } else {
            const user = await ApiService.login(email, password);
            onLogin(user);
        }
    } catch (err) {
        console.error("Login Error:", err);
        setError((err as Error).message);
    } finally {
        setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: AuthProvider) => {
    setIsLoading(true);
    setError('');
    
    const mockEmail = provider === 'GOOGLE' ? 'google_user@gmail.com' : 'fb_user@facebook.com';
    const mockName = provider === 'GOOGLE' ? 'Google User' : 'Facebook User';

    try {
        const user = await ApiService.login(mockEmail, undefined, true, mockName, provider);
        onLogin(user);
    } catch (err) {
        console.error("Social Login Error:", err);
        setError((err as Error).message);
    } finally {
        setIsLoading(false);
    }
  };

  const handleAdminDemo = async () => {
      setIsLoading(true);
      setError('');
      try {
          const users = await ApiService.getAllUsers();
          const admin = users.find(u => u.role === UserRole.ADMIN);
          if (admin) {
              onLogin(admin);
          } else {
              setError("Connected to Backend, but no ADMIN account found. Please register one.");
          }
      } catch (e) {
          console.error("Admin Demo Error:", e);
          // Show the actual error message (e.g., "Failed to fetch" or "DB Error")
          setError(`Backend Error: ${(e as Error).message}`);
      } finally {
          setIsLoading(false);
      }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full space-y-6 border border-slate-100">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4">S</div>
          <h1 className="text-2xl font-bold text-slate-900">{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
          <p className="mt-2 text-sm text-slate-500">Stream Demo Access</p>
        </div>

        {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 break-words">
                {error}
            </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
            <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 pl-10 border rounded-lg" required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
                <Lock className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 pl-10 border rounded-lg" required />
            </div>
          </div>

          {isRegister && (
             <div className="flex items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                <input 
                    type="checkbox" 
                    id="adminReg" 
                    checked={wantsAdmin} 
                    onChange={(e) => setWantsAdmin(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                />
                <label htmlFor="adminReg" className="ml-2 block text-sm text-slate-700 flex items-center gap-2 cursor-pointer select-none">
                    <ShieldCheck size={16} className="text-slate-400" />
                    Register as Administrator
                </label>
             </div>
          )}

          <Button type="submit" className="w-full" loading={isLoading}>
             {isRegister ? (wantsAdmin ? 'Register Admin Account' : 'Register Customer Account') : 'Sign In'}
          </Button>
        </form>

        {!wantsAdmin && (
            <>
                <div className="relative">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="px-2 bg-white text-slate-400">Or continue with</span></div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => handleSocialLogin('GOOGLE')} disabled={isLoading} className="flex items-center justify-center gap-2 p-2 border rounded-lg hover:bg-slate-50 transition">
                        <span className="text-sm font-medium text-slate-600">Google</span>
                    </button>
                    <button onClick={() => handleSocialLogin('FACEBOOK')} disabled={isLoading} className="flex items-center justify-center gap-2 p-2 border rounded-lg hover:bg-slate-50 transition">
                        <span className="text-sm font-medium text-slate-600">Facebook</span>
                    </button>
                </div>
            </>
        )}

        <div className="text-center pt-2">
            <button onClick={() => { setIsRegister(!isRegister); setWantsAdmin(false); }} className="text-indigo-600 text-sm hover:underline">
                {isRegister ? 'Already have an account? Sign In' : 'Need an account? Register'}
            </button>
        </div>
        
        <div className="mt-6 pt-6 border-t border-slate-100">
            <button onClick={handleAdminDemo} className="text-xs text-slate-400 hover:text-slate-600">Fast Admin Login</button>
        </div>
      </div>
    </div>
  );
};