import ModalsProvider from '@/components/Providers/ModalsProvider';
import NextIntlProvider from '@/components/Providers/NextIntlProvider';
import ReduxProvider from '@/components/Providers/ReduxProvider';
import { PrimeReactProvider } from 'primereact/api';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from '@/components/Providers/AuthProvider';

const Providers = ({ children }: { children: React.ReactNode }) => {
    return (
        <ReduxProvider>
            <NextIntlProvider>
                <PrimeReactProvider>
                    <AuthProvider>{children}</AuthProvider>
                </PrimeReactProvider>
                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    closeOnClick
                    pauseOnHover
                    draggable
                    style={{ fontFamily: 'inherit' }}
                />
                <ModalsProvider />
            </NextIntlProvider>
        </ReduxProvider>
    );
};

export default Providers;
