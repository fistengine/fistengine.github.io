const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');

const PORT = 5174;
const WEBSITE_DIR = path.join(__dirname, 'website');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

let mainWindow;

function startLocalServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(req.url.split('?')[0]);
      let filePath = path.join(WEBSITE_DIR, urlPath === '/' ? 'index.html' : urlPath);

      if (!filePath.startsWith(WEBSITE_DIR)) {
        res.writeHead(403);
        return res.end();
      }

      fs.stat(filePath, (err, stats) => {
        if (!err && stats.isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }

        fs.readFile(filePath, (readErr, data) => {
          if (readErr) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            return res.end('Not Found');
          }
          const ext = path.extname(filePath).toLowerCase();
          res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
          res.end(data);
        });
      });
    });

    server.listen(PORT, '127.0.0.1', () => {
      resolve(server);
    });
  });
}

function createWindow() {
    mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0b101c',
    frame: false,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#090e17',
      symbolColor: '#8fa6c0',
      height: 32
    },
    icon: path.join(WEBSITE_DIR, 'logo.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });


  // Load via http://localhost:5174 so Firebase signInWithPopup works natively!
  mainWindow.loadURL(`http://localhost:${PORT}/`);

    // Allow Firebase Google Auth popups inside Electron, open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (
      url.includes('accounts.google.com') ||
      url.includes('apkcity-30fa1.firebaseapp.com') ||
      url.includes('://firebaseapp.com')
    ) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 500,
          height: 640,
          autoHideMenuBar: true,
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false
          }
        }
      };
    }
        shell.openExternal(url);
    return { action: 'deny' };
  });

    // Automatically inject the Steam top bar + crisp SVG Back/Forward arrows into EVERY page
  const injectSteamBar = () => {
    const canGoBack = mainWindow.webContents.navigationHistory.canGoBack();
    const canGoForward = mainWindow.webContents.navigationHistory.canGoForward();

    mainWindow.webContents.executeJavaScript(`
      (function () {
        document.documentElement.classList.add('is-electron');

        if (!document.getElementById('steam-global-bar-style')) {
          const style = document.createElement('style');
          style.id = 'steam-global-bar-style';
          style.textContent = \`
            #steamWindowBar.steam-window-bar {
              display: flex !important;
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              right: 0 !important;
              width: 100% !important;
              height: 32px !important;
              padding: 0 145px 0 12px !important;
              margin: 0 !important;
              z-index: 2147483647 !important;
              background: #090e17 !important;
              border-bottom: 1px solid rgba(102, 192, 244, 0.16) !important;
              align-items: center !important;
              justify-content: space-between !important;
              box-sizing: border-box !important;
              user-select: none !important;
              -webkit-app-region: drag !important;
              pointer-events: auto !important;
            }
                        html.is-electron body {
              padding-top: 32px !important;
              margin-top: 0 !important;
            }
            /* Hide the secondary top header on About, Contact, Privacy, and Terms pages inside the app */
            html.is-electron.fe-subpage #siteHeader,
            html.is-electron.fe-subpage #mobileMenuButton,
            html.is-electron.fe-subpage #mobileDrawer,
            html.is-electron.fe-subpage #mobileDrawerShade {
              display: none !important;
            }
            html.is-electron .store-nav-wrap,
            html.is-electron .store-sidebar,
            html.is-electron .ae-product-topbar,
            html.is-electron .ae-explore-bar {
              top: 32px !important;
            }
            #steamWindowBar .steam-window-right {
              display: flex !important;
              align-items: center !important;
              gap: 8px !important;
              -webkit-app-region: no-drag !important;
            }
            #steamWindowBar .steam-page-badge {
              color: #7ea6c2 !important;
              font-family: Inter, system-ui, sans-serif !important;
              font-size: 10px !important;
              font-weight: 700 !important;
              letter-spacing: 0.9px !important;
              text-transform: uppercase !important;
            }
            #steamWindowBar .steam-home-chip {
              display: inline-flex !important;
              align-items: center !important;
              gap: 5px !important;
              height: 22px !important;
              padding: 0 9px !important;
              border: 1px solid rgba(102, 192, 244, 0.25) !important;
              background: rgba(102, 192, 244, 0.08) !important;
              color: #cbe7fa !important;
              font-family: Inter, system-ui, sans-serif !important;
              font-size: 10px !important;
              font-weight: 700 !important;
              text-decoration: none !important;
              cursor: pointer !important;
              transition: background 0.15s ease, color 0.15s ease !important;
            }
            #steamWindowBar .steam-home-chip:hover {
              background: rgba(102, 192, 244, 0.20) !important;
              color: #ffffff !important;
            }

            #steamWindowBar .steam-window-left {
              display: flex !important;
              align-items: center !important;
              gap: 8px !important;
              height: 100% !important;
            }
            #steamWindowBar .steam-nav-arrows {
              display: flex !important;
              align-items: center !important;
              gap: 2px !important;
              margin-right: 4px !important;
              -webkit-app-region: no-drag !important;
            }
            #steamWindowBar .steam-nav-arrows button {
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
              width: 26px !important;
              height: 24px !important;
              padding: 0 !important;
              border: 0 !important;
              border-radius: 0 !important;
              background: transparent !important;
              color: #9bb2c9 !important;
              cursor: pointer !important;
              transition: color 0.15s ease, background 0.15s ease !important;
            }
            #steamWindowBar .steam-nav-arrows button svg {
              width: 14px !important;
              height: 14px !important;
              display: block !important;
              stroke: currentColor !important;
              fill: none !important;
              stroke-width: 2.3 !important;
              stroke-linecap: round !important;
              stroke-linejoin: round !important;
            }
            #steamWindowBar .steam-nav-arrows button:hover:not(:disabled) {
              color: #ffffff !important;
              background: rgba(255, 255, 255, 0.08) !important;
            }
            #steamWindowBar .steam-nav-arrows button:disabled {
              color: #3c4856 !important;
              cursor: default !important;
            }
            #steamWindowBar .steam-window-left img {
              width: 16px !important;
              height: 16px !important;
              object-fit: contain !important;
              display: block !important;
            }
                        #steamWindowBar .steam-window-title {
              font-family: Inter, system-ui, -apple-system, sans-serif !important;
              font-size: 11px !important;
              font-weight: 800 !important;
              letter-spacing: 0.6px !important;
              color: #66c0f4 !important;
              line-height: 1 !important;
            }
            
          \`;
          (document.head || document.documentElement).appendChild(style);
        }

        const arrowLeftSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>';
        const arrowRightSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

                const pathName = (window.location.pathname || '').toLowerCase();
                const isSubpage = ['about-us.html', 'contact.html', 'privacy-policy.html', 'terms.html'].some(p => pathName.endsWith(p));

        if (isSubpage) document.documentElement.classList.add('fe-subpage');

        const pageLabelMap = {
          'about-us.html': 'ABOUT',
          'contact.html': 'CONTACT',
          'privacy-policy.html': 'PRIVACY POLICY',
          'terms.html': 'TERMS & CONDITIONS'
        };
                const matchedFile = Object.keys(pageLabelMap).find(k => pathName.endsWith(k));
        const pageLabel = matchedFile ? pageLabelMap[matchedFile] : 'STORE';

        const reloadSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>';

        let bar = document.getElementById('steamWindowBar');
        if (!bar) {
          bar = document.createElement('div');
          bar.className = 'steam-window-bar';
          bar.id = 'steamWindowBar';
          bar.innerHTML = \`
            <div class="steam-window-left">
              <div class="steam-nav-arrows">
                <button type="button" id="steamNavBack" title="Back" aria-label="Go back">\${arrowLeftSvg}</button>
                <button type="button" id="steamNavForward" title="Forward" aria-label="Go forward">\${arrowRightSvg}</button>
                <button type="button" id="steamNavReload" title="Reload" aria-label="Reload page">\${reloadSvg}</button>
              </div>
              <img src="logo.png" alt="" onerror="this.style.display='none'">
              <span class="steam-window-title">FistENGINE</span>
              \${pageLabel ? '<span class="steam-page-badge">/ ' + pageLabel + '</span>' : ''}
            </div>
            \${isSubpage ? '<div class="steam-window-right"><a class="steam-home-chip" href="index.html">Store Home</a></div>' : ''}
          \`;
                    document.documentElement.appendChild(bar);
                } else {
          bar.innerHTML = \`
            <div class="steam-window-left">
              <div class="steam-nav-arrows">
                <button type="button" id="steamNavBack" title="Back" aria-label="Go back">\${arrowLeftSvg}</button>
                <button type="button" id="steamNavForward" title="Forward" aria-label="Go forward">\${arrowRightSvg}</button>
                <button type="button" id="steamNavReload" title="Reload" aria-label="Reload page">\${reloadSvg}</button>
              </div>
              <img src="logo.png" alt="" onerror="this.style.display='none'">
              <span class="steam-window-title">FistENGINE</span>
              \${pageLabel ? '<span class="steam-page-badge">/ ' + pageLabel + '</span>' : ''}
            </div>
            \${isSubpage ? '<div class="steam-window-right"><a class="steam-home-chip" href="index.html">Store Home</a></div>' : ''}
          \`;
        }


        const reloadBtn = document.getElementById('steamNavReload');
        if (reloadBtn && reloadBtn.dataset.bound !== 'true') {
          reloadBtn.dataset.bound = 'true';
          reloadBtn.addEventListener('click', () => window.location.reload());
        }

        


        const backBtn = document.getElementById('steamNavBack');
        const forwardBtn = document.getElementById('steamNavForward');
        if (backBtn && forwardBtn) {
          backBtn.disabled = ${!canGoBack};
          forwardBtn.disabled = ${!canGoForward};
          if (backBtn.dataset.bound !== 'true') {
            backBtn.dataset.bound = 'true';
            backBtn.addEventListener('click', () => window.history.back());
            forwardBtn.addEventListener('click', () => window.history.forward());
          }
        }
      })();
    `).catch(() => {});
  };

    mainWindow.webContents.on('dom-ready', injectSteamBar);
  mainWindow.webContents.on('did-finish-load', injectSteamBar);
  mainWindow.webContents.on('did-navigate', injectSteamBar);
  mainWindow.webContents.on('did-navigate-in-page', injectSteamBar);


}


app.whenReady().then(async () => {
  await startLocalServer();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
