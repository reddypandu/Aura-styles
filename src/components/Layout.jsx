import Navbar from './Navbar';
import Footer from './Footer';
import { Toaster } from 'react-hot-toast';

const Layout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF8F5] text-[#191614] overflow-x-clip">
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4500,
          style: {
            borderRadius: '2px',
            background: '#191614',
            color: '#FAF8F5',
            fontSize: '12px',
            fontWeight: '500',
            border: '1px solid #B89146',
            padding: '14px 18px',
          },
        }}
        containerStyle={{
          bottom: 32,
          right: 32,
          zIndex: 99999,
        }}
      />
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
