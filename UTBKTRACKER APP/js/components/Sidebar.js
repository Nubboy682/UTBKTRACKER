// Responsive Navigation: Clean Desktop Sidebar + Mobile Header & Bottom Navigation Bar
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;

  UTBK.Sidebar = function Sidebar(props) {
    var activeTab = props.activeTab;
    var onNavigate = props.onNavigate;
    var userData = props.userData;
    var streakInfo = props.streakInfo;
    var dueVaultCount = props.dueVaultCount;
    var theme = props.theme;
    var onToggleTheme = props.onToggleTheme;
    var onOpenSettings = props.onOpenSettings;
    var onLogout = props.onLogout;
    var Icons = UTBK.Icons;

    var drawerState = useState(false);
    var mobileDrawerOpen = drawerState[0];
    var setMobileDrawerOpen = drawerState[1];

    var fundamentalDone = Boolean(userData && userData.fundamental && userData.fundamental.completed);
    var nickname = (userData && userData.profile && userData.profile.nickname) || 'Pejuang UTBK';
    var ptnShort = (userData && userData.wishlist && userData.wishlist.ptn) || 'Target PTN';

    var navItems = [
      { id: 'dashboard', label: 'Dashboard', shortLabel: 'Beranda', icon: Icons.Home },
      {
        id: 'fundamental',
        label: 'Fase Fundamental',
        shortLabel: 'Fundamental',
        icon: Icons.BookOpen,
        badge: fundamentalDone ? 'Selesai' : '7 Hari',
        badgeTone: fundamentalDone ? 'emerald' : 'amber',
      },
      {
        id: 'practice',
        label: 'Latihan Soal AI',
        shortLabel: 'Latihan AI',
        icon: Icons.Sparkles,
        locked: !fundamentalDone,
      },
      { id: 'tryout', label: 'Tryout & Error Log', shortLabel: 'Tryout', icon: Icons.TrendingUp },
      {
        id: 'vault',
        label: 'Mistake Vault',
        shortLabel: 'Vault',
        icon: Icons.Archive,
        countBadge: dueVaultCount,
      },
      { id: 'timer', label: 'Timer & Fokus', shortLabel: 'Timer', icon: Icons.Clock },
      { id: 'journal', label: 'Jurnal & Energi', shortLabel: 'Jurnal', icon: Icons.Heart },
    ];

    var mobilePrimary = [
      navItems[0], // Dashboard
      navItems[2], // Latihan AI
      navItems[3], // Tryout
      navItems[4], // Vault
    ];

    var moreTabs = ['fundamental', 'timer', 'journal'];
    var isMoreActive = moreTabs.indexOf(activeTab) !== -1;

    function handleSelect(id) {
      onNavigate(id);
      setMobileDrawerOpen(false);
    }

    return html`
      <div>
        <!-- Desktop Fixed Sidebar -->
        <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 bg-white dark:bg-[#111827] border-r border-slate-200/80 dark:border-slate-800/80 z-30">
          <!-- Brand Header -->
          <div className="px-5 pt-5 pb-4 flex items-center justify-between">
            <button onClick=${function () { handleSelect('dashboard'); }} className="flex items-center gap-2.5 text-left group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                <${Icons.GraduationCap} className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-white leading-tight">
                  UTBK Tracker
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Misi 120 Hari • 2027
                </div>
              </div>
            </button>
          </div>

          <!-- User Profile Mini Card -->
          <div className="px-4 pb-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 font-display font-bold text-sm flex items-center justify-center shrink-0">
                    ${nickname.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">${nickname}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">${ptnShort}</div>
                  </div>
                </div>
                <div
                  title="Streak harian aktif"
                  className=${'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold tabular-nums shrink-0 ' +
                    (streakInfo.isRestToday
                      ? 'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300'
                      : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300')}
                >
                  <${streakInfo.isRestToday ? Icons.Coffee : Icons.Flame} className="w-3.5 h-3.5" />
                  <span>${streakInfo.count}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Main Navigation -->
          <nav className="flex-1 px-3 py-1 space-y-1 overflow-y-auto">
            <div className="px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Ruang Belajar
            </div>
            ${navItems.map(function (item) {
              var active = activeTab === item.id;
              var IconComp = item.icon;
              return html`
                <button
                  key=${item.id}
                  onClick=${function () { handleSelect(item.id); }}
                  className=${'w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ' +
                    (active
                      ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white')}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <${IconComp} className=${'w-4 h-4 shrink-0 ' + (active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500')} />
                    <span className="truncate">${item.label}</span>
                  </span>
                  ${item.countBadge > 0 && html`
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white tabular-nums">
                      ${item.countBadge}
                    </span>
                  `}
                  ${item.badge && html`
                    <span className=${'px-1.5 py-0.5 text-[10px] font-semibold rounded-md ' +
                      (item.badgeTone === 'emerald'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300')}>
                      ${item.badge}
                    </span>
                  `}
                  ${item.locked && html`
                    <span title="Mode Pratinjau (Selesaikan Fase Fundamental untuk akses penuh)" className="text-slate-400 dark:text-slate-500">
                      <${Icons.Lock} className="w-3.5 h-3.5" />
                    </span>
                  `}
                </button>
              `;
            })}
          </nav>

          <!-- Bottom Actions -->
          <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-1">
            <button
              onClick=${onOpenSettings}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <${Icons.Settings} className="w-4 h-4 text-slate-400" />
              <span>Profil & Pengaturan</span>
            </button>
            <div className="flex items-center gap-1.5 pt-1">
              <button
                onClick=${onToggleTheme}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors"
                title="Ganti Tema Terang / Gelap"
              >
                <${theme === 'dark' ? Icons.Sun : Icons.Moon} className="w-3.5 h-3.5" />
                <span>${theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
              <button
                onClick=${onLogout}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                title="Keluar Akun"
              >
                <${Icons.LogOut} className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </aside>

        <!-- Mobile Top Bar -->
        <header className="lg:hidden sticky top-0 z-30 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 h-14 flex items-center justify-between">
          <button onClick=${function () { handleSelect('dashboard'); }} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white">
              <${Icons.GraduationCap} className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white">UTBK Tracker</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold tabular-nums">
              <${streakInfo.isRestToday ? Icons.Coffee : Icons.Flame} className="w-3.5 h-3.5" />
              <span>${streakInfo.count}</span>
            </div>
            <button
              onClick=${onToggleTheme}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              aria-label="Toggle Dark Mode"
            >
              <${theme === 'dark' ? Icons.Sun : Icons.Moon} className="w-4 h-4" />
            </button>
            <button
              onClick=${onOpenSettings}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              aria-label="Pengaturan"
            >
              <${Icons.Settings} className="w-4 h-4" />
            </button>
          </div>
        </header>

        <!-- Mobile Bottom Navigation Bar -->
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 pb-safe">
          <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
            ${mobilePrimary.map(function (item) {
              var active = activeTab === item.id;
              var IconComp = item.icon;
              return html`
                <button
                  key=${item.id}
                  onClick=${function () { handleSelect(item.id); }}
                  className=${'relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ' +
                    (active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400')}
                >
                  <div className=${'relative p-1.5 rounded-xl transition-colors ' + (active ? 'bg-brand-50 dark:bg-brand-500/15' : '')}>
                    <${IconComp} className="w-5 h-5" />
                    ${item.countBadge > 0 && html`
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                        ${item.countBadge > 9 ? '9+' : item.countBadge}
                      </span>
                    `}
                  </div>
                  <span>${item.shortLabel}</span>
                </button>
              `;
            })}
            <button
              onClick=${function () { setMobileDrawerOpen(true); }}
              className=${'flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ' +
                (isMoreActive || mobileDrawerOpen ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400')}
            >
              <div className=${'p-1.5 rounded-xl ' + (isMoreActive ? 'bg-brand-50 dark:bg-brand-500/15' : '')}>
                <${Icons.Menu} className="w-5 h-5" />
              </div>
              <span>Lainnya</span>
            </button>
          </div>
        </nav>

        <!-- Mobile "Lainnya" Bottom Sheet Drawer -->
        ${mobileDrawerOpen && html`
          <div className="lg:hidden fixed inset-0 z-50 flex items-end">
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick=${function () { setMobileDrawerOpen(false); }}></div>
            <div className="relative w-full bg-white dark:bg-[#111827] rounded-t-3xl border-t border-slate-200 dark:border-slate-800 p-5 pb-8 animate-modal-pop">
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-4"></div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="font-display font-bold text-base text-slate-900 dark:text-white">Menu Lainnya</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Halo, ${nickname}</div>
                </div>
                <button onClick=${function () { setMobileDrawerOpen(false); }} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500">
                  <${Icons.X} className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2">
                ${[navItems[1], navItems[5], navItems[6]].map(function (item) {
                  var IconComp = item.icon;
                  var active = activeTab === item.id;
                  return html`
                    <button
                      key=${item.id}
                      onClick=${function () { handleSelect(item.id); }}
                      className=${'flex items-center justify-between p-3.5 rounded-2xl border text-left transition-colors ' +
                        (active
                          ? 'bg-brand-50 dark:bg-brand-500/15 border-brand-200 dark:border-brand-500/30 text-brand-700 dark:text-brand-300'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/60 text-slate-800 dark:text-slate-200')}
                    >
                      <span className="flex items-center gap-3 font-medium text-sm">
                        <${IconComp} className="w-5 h-5" />
                        <span>${item.label}</span>
                      </span>
                      <${Icons.ChevronRight} className="w-4 h-4 opacity-60" />
                    </button>
                  `;
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                <button
                  onClick=${function () { setMobileDrawerOpen(false); onOpenSettings(); }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  <${Icons.Settings} className="w-4 h-4" />
                  <span>Pengaturan</span>
                </button>
                <button
                  onClick=${function () { setMobileDrawerOpen(false); onLogout(); }}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-sm font-medium text-rose-600 dark:text-rose-400"
                >
                  <${Icons.LogOut} className="w-4 h-4" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          </div>
        `}
      </div>
    `;
  };
})(window.UTBK);
