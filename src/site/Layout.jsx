import { useEffect, useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import SearchDialog from './SearchDialog';
import SiteBackground from './SiteBackground';
import { Sidebar } from './Sidebar';

/** 文档/组件页带侧栏，首页等页面占满宽度 */
export default function Layout({ children }) {
  const { pathname } = useLocation();
  const withSidebar = pathname.startsWith('/c/') || pathname === '/c';
  const [searchOpen, setSearchOpen] = useState(false);

  // 路由切换先回到顶部，避免新页面继承上一页的滚动位置
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = event => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      setSearchOpen(open => !open);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <SiteBackground />

      <div className="app-layer">
        <Navbar onOpenSearch={() => setSearchOpen(true)} />

        {withSidebar ? (
          <div className="sn-shell">
            <Sidebar />
            <main className="sn-main">
              <div className="route-fade" key={pathname}>
                {children}
              </div>
            </main>
          </div>
        ) : (
          <main>
            <div className="route-fade" key={pathname}>
              {children}
            </div>
          </main>
        )}
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
