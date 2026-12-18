import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, resendVerification } = useAuth();
  const navigate = useNavigate();

  const handleResend = async () => {
    if (!email) {
      toast.error('Please enter your email address first');
      return;
    }
    const { error } = await resendVerification(email);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Verification email sent');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn({ email, password });
    if (error) {
      console.error('Login Error:', error);
      toast.error(error.message);
    } else {
      toast.success('Welcome back to Aura Styles');
      navigate('/dashboard');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#FAF8F5]">
      <div className="max-w-md w-full">
        <div className="border border-[#DFD5C5] p-8 sm:p-12 bg-white shadow-[0_24px_60px_-24px_rgba(25,22,20,0.14)]">
          <div className="text-center mb-10 flex flex-col items-center">
            <BrandLogo size="sm" />
            <h1 className="font-editorial text-4xl font-semibold text-[#191614] mt-6 mb-2">
              Welcome Back
            </h1>
            <p className="text-[11px] font-medium text-[#8C6A2B] uppercase tracking-[0.25em]">
              Sign in to Aura Styles
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  className="w-full pl-11 pr-4 py-3.5 bg-[#FAF8F5] border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs text-[#191614]"
                  placeholder="you@aurastyles.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Mail className="absolute left-3.5 top-3.5 text-[#8C6A2B] w-4 h-4" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  className="w-full pl-11 pr-4 py-3.5 bg-[#FAF8F5] border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs text-[#191614]"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Lock className="absolute left-3.5 top-3.5 text-[#8C6A2B] w-4 h-4" />
              </div>
              <div className="flex justify-between items-center pt-1">
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-[11px] text-[#786F66] hover:text-[#191614]"
                >
                  Resend verification?
                </button>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-[#8C6A2B] hover:text-[#191614]"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#191614] text-[#FAF8F5] py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#B89146] transition-all flex items-center justify-center gap-3"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-[#EDE6DA] text-center">
            <p className="text-xs text-[#786F66] mb-2">New to Aura Styles?</p>
            <Link
              to="/signup"
              className="text-[#8C6A2B] font-semibold uppercase text-xs tracking-[0.2em] hover:text-[#191614]"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
