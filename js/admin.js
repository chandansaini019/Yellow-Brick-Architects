(() => {
  const supa = window.YBA_SUPABASE;
  if (!supa) return;
  const { client, bucket } = supa;

  const authView = document.getElementById('admin-auth-view');
  const pendingView = document.getElementById('admin-pending-view');
  const dashView = document.getElementById('admin-dashboard-view');

  const authForm = document.getElementById('admin-auth-form');
  const authEmail = document.getElementById('auth-email');
  const authPassword = document.getElementById('auth-password');
  const authSubmitBtn = document.getElementById('auth-submit-btn');
  const authAlert = document.getElementById('auth-alert');
  const authModeBtns = document.querySelectorAll('[data-auth-mode]');

  const pendingEmailText = document.getElementById('pending-email-text');
  const pendingRefreshBtn = document.getElementById('pending-refresh-btn');
  const pendingSignoutBtn = document.getElementById('pending-signout-btn');

  const adminUserLabel = document.getElementById('admin-user-label');
  const adminSignoutBtn = document.getElementById('admin-signout-btn');

  const uploadForm = document.getElementById('admin-upload-form');
  const uploadDropzone = document.getElementById('upload-dropzone');
  const uploadFileInput = document.getElementById('upload-file');
  const uploadPreview = document.getElementById('upload-preview');
  const dropzonePlaceholder = document.getElementById('dropzone-placeholder');
  const uploadAlert = document.getElementById('upload-alert');
  const uploadSubmitBtn = document.getElementById('upload-submit-btn');

  const itemsGrid = document.getElementById('admin-items-grid');
  const adminFilterBtns = document.querySelectorAll('[data-admin-filter]');

  let authMode = 'signin';
  let adminFilter = 'all';
  let cachedItems = [];
  let currentUser = null;

  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const setAlert = (el, msg, type = 'info') => {
    if (!el) return;
    if (!msg) {
      el.className = 'admin-alert';
      el.textContent = '';
      return;
    }
    el.className = `admin-alert admin-alert--${type} show`;
    el.textContent = msg;
  };

  const notify = (msg) => {
    if (typeof window.YBA_SHOW_TOAST === 'function') {
      window.YBA_SHOW_TOAST(msg);
    }
  };

  // Switch Sign In / Create Account tabs
  authModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      authMode = btn.getAttribute('data-auth-mode');
      authModeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      authSubmitBtn.textContent =
        authMode === 'signin' ? 'Sign In to Studio' : 'Create Studio Account';
      setAlert(authAlert, '');
    });
  });

  // Auth submit
  authForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert(authAlert, '');
    const email = authEmail.value.trim();
    const password = authPassword.value;

    authSubmitBtn.disabled = true;
    try {
      if (authMode === 'signin') {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await client.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          setAlert(
            authAlert,
            'Account created! Check your email to confirm, then sign in.',
            'success'
          );
          return;
        }
      }
      await syncAuthView();
    } catch (err) {
      setAlert(authAlert, err.message || 'Authentication failed.', 'error');
    } finally {
      authSubmitBtn.disabled = false;
    }
  });

  const signOut = async () => {
    await client.auth.signOut();
    await syncAuthView();
  };
  adminSignoutBtn?.addEventListener('click', signOut);
  pendingSignoutBtn?.addEventListener('click', signOut);
  pendingRefreshBtn?.addEventListener('click', async () => {
    await client.auth.refreshSession();
    await syncAuthView();
  });

  // Dropzone file preview
  const showFilePreview = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      uploadPreview.src = ev.target.result;
      uploadPreview.classList.add('show');
      dropzonePlaceholder.style.display = 'none';
    };
    reader.readAsDataURL(file);
  };

  uploadFileInput?.addEventListener('change', () => {
    const file = uploadFileInput.files?.[0];
    if (file) showFilePreview(file);
  });

  uploadDropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadDropzone.classList.add('dragover');
  });

  uploadDropzone?.addEventListener('dragleave', () => {
    uploadDropzone.classList.remove('dragover');
  });

  uploadDropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadDropzone.classList.remove('dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file && uploadFileInput) {
      const dt = new DataTransfer();
      dt.items.add(file);
      uploadFileInput.files = dt.files;
      showFilePreview(file);
    }
  });

  // Upload & Publish new item
  uploadForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert(uploadAlert, '');

    const file = uploadFileInput.files?.[0];
    if (!file) {
      setAlert(uploadAlert, 'Please choose an image file first.', 'error');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setAlert(uploadAlert, 'Image must be 15 MB or smaller.', 'error');
      return;
    }

    const title = document.getElementById('upload-title').value.trim();
    const category = document.getElementById('upload-category').value;
    const sortOrder = Number(document.getElementById('upload-order').value || 0);
    const subtitle = document.getElementById('upload-subtitle').value.trim() || null;
    const isFeatured = document.getElementById('upload-featured').checked;
    const isPublished = document.getElementById('upload-published').checked;

    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const safeSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'design';
    const storagePath = `${category}/${Date.now()}-${safeSlug}.${ext}`;

    uploadSubmitBtn.disabled = true;
    uploadSubmitBtn.textContent = 'Uploading...';

    try {
      const { error: upErr } = await client.storage
        .from(bucket)
        .upload(storagePath, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw upErr;

      const { data: pubData } = client.storage.from(bucket).getPublicUrl(storagePath);
      const imageUrl = pubData.publicUrl;

      const { error: insErr } = await client.from('yba_portfolio_items').insert({
        title,
        category,
        subtitle,
        image_url: imageUrl,
        storage_path: storagePath,
        is_featured_home: isFeatured,
        is_published: isPublished,
        sort_order: sortOrder,
        created_by: currentUser?.id || null,
      });

      if (insErr) {
        await client.storage.from(bucket).remove([storagePath]);
        throw insErr;
      }

      uploadForm.reset();
      document.getElementById('upload-featured').checked = true;
      document.getElementById('upload-published').checked = true;
      document.getElementById('upload-order').value = String(sortOrder + 10);
      uploadPreview.classList.remove('show');
      uploadPreview.src = '';
      dropzonePlaceholder.style.display = '';

      setAlert(uploadAlert, `Uploaded "${title}" successfully!`, 'success');
      notify(`Published: ${title}`);
      await loadAdminItems();
    } catch (err) {
      setAlert(uploadAlert, err.message || 'Upload failed.', 'error');
    } finally {
      uploadSubmitBtn.disabled = false;
      uploadSubmitBtn.textContent = 'Upload & Publish Design';
    }
  });

  // Render & manage existing items
  const renderAdminItems = () => {
    const totalEl = document.getElementById('stat-total');
    const elevEl = document.getElementById('stat-elevations');
    const planEl = document.getElementById('stat-plans');
    const homeEl = document.getElementById('stat-home');

    if (totalEl) totalEl.textContent = String(cachedItems.length);
    if (elevEl) elevEl.textContent = String(cachedItems.filter((i) => i.category === 'elevation').length);
    if (planEl) planEl.textContent = String(cachedItems.filter((i) => i.category === 'floor_plan').length);
    if (homeEl) homeEl.textContent = String(cachedItems.filter((i) => i.is_featured_home && i.is_published).length);

    const list =
      adminFilter === 'all'
        ? cachedItems
        : cachedItems.filter((i) => i.category === adminFilter);

    if (!list.length) {
      itemsGrid.innerHTML =
        '<p style="color:var(--text-muted); grid-column:1/-1;">No designs in this category yet.</p>';
      return;
    }

    itemsGrid.innerHTML = list
      .map(
        (item) => `
      <article class="admin-item-card" data-id="${item.id}">
        <div class="admin-item-thumb">
          <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.title)}" loading="lazy">
          <span class="portfolio-tag">${item.is_published ? 'Live' : 'Hidden'}</span>
        </div>
        <div class="admin-item-body">
          <div class="form-group" style="margin-bottom:0;">
            <label>Title</label>
            <input type="text" class="form-control js-edit-title" value="${escapeHtml(item.title)}">
          </div>
          <div class="admin-form-row">
            <div class="form-group" style="margin-bottom:0;">
              <label>Category</label>
              <select class="form-control js-edit-category">
                <option value="elevation" ${item.category === 'elevation' ? 'selected' : ''}>3D Elevation</option>
                <option value="floor_plan" ${item.category === 'floor_plan' ? 'selected' : ''}>2D Floor Plan</option>
                <option value="interior" ${item.category === 'interior' ? 'selected' : ''}>Interior Design</option>
                <option value="other" ${item.category === 'other' ? 'selected' : ''}>Other</option>
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label>Order</label>
              <input type="number" class="form-control js-edit-order" value="${item.sort_order}">
            </div>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Subtitle / Notes</label>
            <input type="text" class="form-control js-edit-subtitle" value="${escapeHtml(item.subtitle || '')}">
          </div>
          <div style="display:flex; gap:14px; flex-wrap:wrap; font-size:0.86rem; font-weight:600; margin-top:4px;">
            <label class="admin-check">
              <input type="checkbox" class="js-edit-featured" ${item.is_featured_home ? 'checked' : ''}> Home
            </label>
            <label class="admin-check">
              <input type="checkbox" class="js-edit-published" ${item.is_published ? 'checked' : ''}> Published
            </label>
          </div>
          <div class="admin-item-actions">
            <button type="button" class="btn btn-gold btn-sm js-save-item" style="flex:1;">Save</button>
            <button type="button" class="btn btn-danger btn-sm js-delete-item">Delete</button>
          </div>
        </div>
      </article>
    `
      )
      .join('');

    itemsGrid.querySelectorAll('.admin-item-card').forEach((card) => {
      const id = Number(card.getAttribute('data-id'));
      const item = cachedItems.find((i) => i.id === id);
      if (!item) return;

      card.querySelector('.js-save-item')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        btn.textContent = 'Saving...';
        try {
          const payload = {
            title: card.querySelector('.js-edit-title').value.trim(),
            category: card.querySelector('.js-edit-category').value,
            sort_order: Number(card.querySelector('.js-edit-order').value || 0),
            subtitle: card.querySelector('.js-edit-subtitle').value.trim() || null,
            is_featured_home: card.querySelector('.js-edit-featured').checked,
            is_published: card.querySelector('.js-edit-published').checked,
          };
          const { error } = await client
            .from('yba_portfolio_items')
            .update(payload)
            .eq('id', id);
          if (error) throw error;
          notify(`Saved "${payload.title}"`);
          await loadAdminItems();
        } catch (err) {
          notify(err.message || 'Save failed');
        } finally {
          btn.disabled = false;
          btn.textContent = 'Save';
        }
      });

      card.querySelector('.js-delete-item')?.addEventListener('click', async (e) => {
        if (!window.confirm(`Delete "${item.title}" permanently?`)) return;
        const btn = e.currentTarget;
        btn.disabled = true;
        try {
          const { error } = await client
            .from('yba_portfolio_items')
            .delete()
            .eq('id', id);
          if (error) throw error;

          if (item.storage_path) {
            await client.storage.from(bucket).remove([item.storage_path]);
          }
          notify(`Deleted "${item.title}"`);
          await loadAdminItems();
        } catch (err) {
          notify(err.message || 'Delete failed');
          btn.disabled = false;
        }
      });
    });
  };

  adminFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      adminFilter = btn.getAttribute('data-admin-filter');
      adminFilterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderAdminItems();
    });
  });

  const loadAdminItems = async () => {
    const { data, error } = await client
      .from('yba_portfolio_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error) {
      setAlert(uploadAlert, error.message, 'error');
      return;
    }
    cachedItems = data || [];
    renderAdminItems();
  };

  const syncAuthView = async () => {
    const { data } = await client.auth.getSession();
    const user = data?.session?.user || null;
    currentUser = user;

    if (!user) {
      authView.style.display = '';
      pendingView.style.display = 'none';
      dashView.style.display = 'none';
      return;
    }

    const isAdmin = user.app_metadata?.role === 'yba_admin';
    if (!isAdmin) {
      authView.style.display = 'none';
      pendingView.style.display = '';
      dashView.style.display = 'none';
      if (pendingEmailText) {
        pendingEmailText.innerHTML = `Signed in as <strong>${escapeHtml(user.email)}</strong>, which does not yet have the <code>yba_admin</code> role.`;
      }
      return;
    }

    authView.style.display = 'none';
    pendingView.style.display = 'none';
    dashView.style.display = '';
    if (adminUserLabel) {
      adminUserLabel.textContent = `Signed in as ${user.email}`;
    }
    await loadAdminItems();
  };

  syncAuthView();
})();
