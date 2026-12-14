import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import Navbar from './Navbar';
import SearchDialog from './SearchDialog';
import SiteBackground from './SiteBackground';
import { Sidebar } from './Sidebar';

/** 文档/组件页带侧栏，首页等页面占满宽度 */
export default function Layout({ children }) {
  const { pathname } = useLocation();
  const withSidebar = pathname.startsWith('/c/') || pathname === '/c';
  const [searchOpen, setSearchOpen] = useState(false);
  const firstRoute = useRef(true);

  // 路由切换先回到顶部，避免新页面继承上一页的滚动位置
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // SPA 切换后把焦点交给新页面的标题，读屏用户能感知页面已变化
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }

    const heading = document.querySelector('[data-route-main] h1');
    if (!heading) return;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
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
      <a className="skip-link" href="#main-content">
        跳到主要内容
      </a>

      <SiteBackground />

      <div className="app-layer">
        <Navbar onOpenSearch={() => setSearchOpen(true)} />

        {withSidebar ? (
          <div className="sn-shell">
            <Sidebar />
            <main className="sn-main" id="main-content" data-route-main tabIndex={-1}>
              <div className="route-fade" key={pathname}>
                <ErrorBoundary key={pathname} variant="page">
                  {children}
                </ErrorBoundary>
              </div>
            </main>
          </div>
        ) : (
          <main id="main-content" data-route-main tabIndex={-1}>
            <div className="route-fade" key={pathname}>
              <ErrorBoundary key={pathname} variant="page">
                {children}
              </ErrorBoundary>
            </div>
          </main>
        )}
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
