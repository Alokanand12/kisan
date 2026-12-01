import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import HelpAssistant from '../common/HelpAssistant';

function MainLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="container" style={{ flex: 1, paddingTop: '2rem', paddingBottom: '2rem' }}>
        <Outlet />
      </main>
      <Footer />
      <HelpAssistant />
    </div>
  );
}

export default MainLayout;
