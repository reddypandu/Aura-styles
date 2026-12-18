import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-[#FAF8F5]/90 backdrop-blur-sm flex items-center justify-center z-[100]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-10 h-10 text-[#B89146] animate-spin" />
          <p className="font-editorial text-lg tracking-[0.2em] uppercase text-[#191614] animate-pulse">
            Aura Styles
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center py-16">
      <Loader2 className="w-8 h-8 text-[#B89146] animate-spin" />
    </div>
  );
};

export default LoadingSpinner;
