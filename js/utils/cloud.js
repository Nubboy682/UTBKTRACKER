// Cloud Sync & Auth (Supabase REST, tanpa SDK). Aktif hanya jika js/config.js terisi.
(function (UTBK) {
  var CFG = window.UTBK_CONFIG || {};
  var SKEY = 'utbk_tracker_v1_cloud_session';

  function enabled() {
    return Boolean(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
  }

  function toEmail(identifier) {
    var id = String(identifier || '').trim().toLowerCase();
    return id.indexOf('@') !== -1 ? id : id.replace(/[^a-z0-9._-]/g, '') + '@utbk-tracker.app';
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; }
  }

  function setSession(s) {
    if (!s) localStorage.removeItem(SKEY);
    else localStorage.setItem(SKEY, JSON.stringify(s));
  }

  function friendlyError(status, body) {
    var code = String((body && body.error_code) || '').toLowerCase();
    var msg = String((body && (body.msg || body.error_description || body.message || body.error)) || '').toLowerCase();
    if (code === 'email_address_invalid' || msg.indexOf('invalid') !== -1 && msg.indexOf('email') !== -1) return 'Format email tidak valid. Gunakan alamat email yang benar (contoh: nama@gmail.com).';
    if (msg.indexOf('email not confirmed') !== -1) return 'Email belum dikonfirmasi. Cek inbox emailmu untuk klik tautan verifikasi, atau matikan "Confirm email" di dashboard Supabase.';
    if (msg.indexOf('invalid login') !== -1) return 'Email atau password salah.';
    if (msg.indexOf('already registered') !== -1 || msg.indexOf('already been registered') !== -1) return 'Email ini sudah terdaftar. Silakan pindah ke tab Masuk (Login).';
    if (msg.indexOf('password') !== -1 && msg.indexOf('least') !== -1) return 'Password minimal 6 karakter.';
    if (msg.indexOf('rate limit') !== -1) return 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.';
    if (status === 0) return 'Tidak ada koneksi internet. Coba lagi.';
    return 'Terjadi kesalahan server' + (msg ? ': ' + msg : '.');
  }

  function request(path, opts, token) {
    opts = opts || {};
    var baseHeaders = {
      'Content-Type': 'application/json',
      apikey: CFG.SUPABASE_ANON_KEY,
    };
    if (token) {
      baseHeaders.Authorization = 'Bearer ' + token;
    } else if (CFG.SUPABASE_ANON_KEY && CFG.SUPABASE_ANON_KEY.indexOf('eyJ') === 0) {
      baseHeaders.Authorization = 'Bearer ' + CFG.SUPABASE_ANON_KEY;
    }
    var headers = Object.assign(baseHeaders, opts.headers || {});
    return fetch(CFG.SUPABASE_URL + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    }).then(function (res) {
      return res.text().then(function (t) {
        var body = null;
        try { body = t ? JSON.parse(t) : null; } catch (e) {}
        return { ok: res.ok, status: res.status, body: body };
      });
    }).catch(function () {
      return { ok: false, status: 0, body: null };
    });
  }

  function storeAuth(body) {
    var s = {
      accessToken: body.access_token,
      refreshToken: body.refresh_token,
      expiresAt: Math.floor(Date.now() / 1000) + (body.expires_in || 3600),
      userId: body.user.id,
      nickname: (body.user.user_metadata && body.user.user_metadata.nickname) || '',
      identifier: (body.user.user_metadata && body.user.user_metadata.identifier) || body.user.email,
    };
    setSession(s);
    return s;
  }

  function validToken() {
    var s = getSession();
    if (!s) return Promise.resolve(null);
    if (s.expiresAt - 60 > Date.now() / 1000) return Promise.resolve(s.accessToken);
    return request('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refreshToken } })
      .then(function (r) {
        if (!r.ok) return null;
        return storeAuth(r.body).accessToken;
      });
  }

  UTBK.Cloud = {
    enabled: enabled,
    getSession: getSession,

    // Tangkap sesi otomatis jika user masuk dari link konfirmasi email (#access_token=...)
    consumeUrlSession: function () {
      if (!enabled() || !window.location.hash || window.location.hash.indexOf('access_token=') === -1) {
        return Promise.resolve(null);
      }
      var params = new URLSearchParams(window.location.hash.slice(1));
      var accessToken = params.get('access_token');
      var refreshToken = params.get('refresh_token') || '';
      var expiresIn = Number(params.get('expires_in') || 3600);
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
      }
      if (!accessToken) return Promise.resolve(null);
      return request('/auth/v1/user', {}, accessToken).then(function (r) {
        if (!r.ok || !r.body || !r.body.id) return null;
        return storeAuth({
          access_token: accessToken,
          refresh_token: refreshToken,
          expires_in: expiresIn,
          user: r.body,
        });
      });
    },

    signUp: function (identifier, nickname, password) {
      var clean = String(identifier).trim().toLowerCase();
      var redirectUrl = window.location.origin && window.location.origin !== 'null'
        ? (window.location.origin + window.location.pathname)
        : '';
      var path = '/auth/v1/signup' + (redirectUrl ? ('?redirect_to=' + encodeURIComponent(redirectUrl)) : '');
      return request(path, {
        method: 'POST',
        body: { email: toEmail(clean), password: password, data: { nickname: nickname, identifier: clean } },
      }).then(function (r) {
        if (!r.ok) return { ok: false, error: friendlyError(r.status, r.body) };
        if (!r.body || !r.body.access_token) {
          return {
            ok: false,
            needsConfirmation: true,
            error: 'Akun berhasil dibuat! Cek inbox emailmu untuk klik tautan konfirmasi lalu Login (atau matikan "Confirm email" di dashboard Supabase agar bisa langsung masuk).',
          };
        }
        var s = storeAuth(r.body);
        return { ok: true, userId: s.userId };
      });
    },

    signIn: function (identifier, password) {
      return request('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: { email: toEmail(identifier), password: password },
      }).then(function (r) {
        if (!r.ok) return { ok: false, error: friendlyError(r.status, r.body) };
        var s = storeAuth(r.body);
        return { ok: true, userId: s.userId, nickname: s.nickname, identifier: s.identifier };
      });
    },

    signOut: function () { setSession(null); },

    fetchData: function () {
      var s = getSession();
      return validToken().then(function (token) {
        if (!token || !s) return { ok: false };
        return request('/rest/v1/user_data?select=data&user_id=eq.' + s.userId, {}, token).then(function (r) {
          if (!r.ok) return { ok: false };
          return { ok: true, data: r.body && r.body[0] ? r.body[0].data : null };
        });
      });
    },

    pushData: function (data) {
      var s = getSession();
      if (!s || !data) return Promise.resolve({ ok: false });
      return validToken().then(function (token) {
        if (!token) return { ok: false };
        return request('/rest/v1/user_data?on_conflict=user_id', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: { user_id: s.userId, data: data, updated_at: new Date().toISOString() },
        }, token).then(function (r) { return { ok: r.ok }; });
      });
    },

    deleteAccount: function () {
      return validToken().then(function (token) {
        if (!token) return { ok: false, error: 'Sesi berakhir. Silakan login ulang.' };
        return request('/rest/v1/rpc/delete_user', { method: 'POST', body: {} }, token).then(function (r) {
          if (!r.ok) return { ok: false, error: 'Gagal menghapus akun di server. Pastikan fungsi delete_user sudah dibuat (SETUP_CLOUD.md).' };
          setSession(null);
          return { ok: true };
        });
      });
    },
  };
})(window.UTBK);
