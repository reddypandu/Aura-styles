import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Mail, ArrowRight, Loader2, ArrowLeft } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPassword(email);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Password reset link sent to your email');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#FAF8F5]">
      <div className="max-w-md w-full">
        <div className="border border-[#DFD5C5] p-8 sm:p-12 bg-white shadow-[0_24px_60px_-24px_rgba(25,22,20,0.14)]">
          <Link
            to="/login"
            className="inline-flex items-center text-xs font-semibold uppercase tracking-[0.18em] text-[#786F66] hover:text-[#191614] mb-8 transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-2 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Sign In</span>
          </Link>

          <div className="text-center mb-10">
            <h1 className="font-editorial text-4xl font-semibold text-[#191614] mb-2">
              Reset Password
            </h1>
            <p className="text-[11px] font-medium text-[#8C6A2B] uppercase tracking-[0.25em]">
              Recover Your Aura Styles Account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                Registered Email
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

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#191614] text-[#FAF8F5] py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#B89146] transition-all flex items-center justify-center gap-3"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
