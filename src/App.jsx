import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { AppProvider, useApp } from './store/AppContext.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import Topbar from './components/layout/Topbar.jsx';
import Toast from './components/ui/Toast.jsx';
import Login from './screens/Login.jsx';
import Dashboard from './screens/Dashboard.jsx';
import Inbox from './screens/Inbox.jsx';
import Browser from './screens/Browser.jsx';
import SmartMatch from './screens/SmartMatch.jsx';
import ProposalBuilder from './screens/ProposalBuilder.jsx';
import Proposals from './screens/Proposals.jsx';
import Freshness from './screens/Freshness.jsx';
import Users from './screens/Users.jsx';
import { canSeeScreen } from './utils/access.js';

function Inner() {
  const { screen, authChecked, authUser } = useApp();

  useEffect(() => {
    const onError = (e) => {
      const img = e.target;
      if (img.tagName === 'IMG' && !img.dataset.fb) {
        img.dataset.fb = '1';
        img.src = `https://picsum.photos/seed/${encodeURIComponent((img.alt || 'cofynd').replace(/\W/g, '') || 'cofynd')}/600/360`;
      }
    };
    document.addEventListener('error', onError, true);
    return () => document.removeEventListener('error', onError, true);
  }, []);

  if (!authChecked) {
    return (
      <div className="app-boot">
        <Loader2 className="spin" />
      </div>
    );
  }

  if (!authUser) {
    return <Login />;
  }

  // Never render a screen the current user isn't allowed to see.
  const allowed = canSeeScreen(authUser, screen);

  return (
    <div className="app">
      <Sidebar />
      <div className="workspace">
        <Topbar />
        <main id="main">
          <div className="screen active">
            {!allowed ? (
              <div className="card empty" style={{ marginTop: 24 }}>
                <div>You don’t have access to this section.</div>
              </div>
            ) : (
              <>
                {screen === 'dashboard' && <Dashboard />}
                {screen === 'inbox'     && <Inbox />}
                {screen === 'browser'   && <Browser />}
                {screen === 'match'     && <SmartMatch />}
                {screen === 'proposal'  && <ProposalBuilder />}
                {screen === 'proposals' && <Proposals />}
                {screen === 'freshness' && <Freshness />}
                {screen === 'users'     && <Users />}
              </>
            )}
          </div>
        </main>
      </div>
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  );
}
