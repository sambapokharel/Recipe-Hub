/**
 * RecipeHub - Comments Section
 * Full CRUD: load, post, edit, delete comments with pagination.
 */

let _commentPage  = 1;
let _recipeId     = null;
const _LIMIT      = 10;

/**
 * Initialise the comments section.
 * @param {string} recipeId
 */
function initComments(recipeId) {
  _recipeId = recipeId;
  _commentPage = 1;
  setupCommentForm();
  loadComments(false);
}

/** Load (or append) comments for the current recipe. */
async function loadComments(append) {
  try {
    const data = await apiFetch(
      '/api/recipes/' + _recipeId + '/comments?page=' + _commentPage + '&limit=' + _LIMIT
    );

    // Update count badge
    const badge = document.getElementById('comments-count-badge');
    if (badge) badge.textContent = '(' + data.pagination.total + ')';

    const list  = document.getElementById('comments-list');
    const empty = document.getElementById('comments-empty');
    const more  = document.getElementById('load-more-btn');

    if (!append) list.innerHTML = '';

    if (data.comments.length === 0 && !append) {
      empty.classList.remove('hidden');
    } else {
      empty.classList.add('hidden');
      data.comments.forEach(function(c) {
        list.insertAdjacentHTML('beforeend', buildCommentCard(c));
      });
    }

    if (data.pagination.hasMore) {
      more.classList.remove('hidden');
    } else {
      more.classList.add('hidden');
    }
  } catch (err) {
    showToast('Could not load comments.', 'error');
  }
}

/** Build HTML for a single comment card. */
function buildCommentCard(c) {
  const user    = getCurrentUser();
  const isOwner = user && c.user && (user._id === c.user._id || user.id === c.user._id);
  const wasEdited = c.updatedAt && c.updatedAt !== c.createdAt;

  return '<div class="flex gap-3 group" id="comment-' + c._id + '">'
    + '<img src="' + getProfileImg(c.user && c.user.profileImage, c.user && c.user.fullName) + '"'
    + ' alt="' + escapeHtml(c.user ? c.user.fullName : '') + '"'
    + ' class="w-9 h-9 rounded-full object-cover flex-shrink-0 mt-0.5" />'
    + '<div class="flex-1 min-w-0">'
    + '<div class="flex flex-wrap items-center gap-2 mb-1">'
    + '<span class="font-semibold text-sm text-gray-900">' + escapeHtml(c.user ? c.user.fullName : 'Unknown') + '</span>'
    + '<span class="text-xs text-gray-400">' + formatDate(c.createdAt) + '</span>'
    + (wasEdited ? '<span class="text-xs text-gray-400 italic">(edited)</span>' : '')
    + '</div>'
    + '<p class="text-sm text-gray-700 leading-relaxed break-words" id="comment-text-' + c._id + '">'
    + escapeHtml(c.content)
    + '</p>'
    + (isOwner
      ? '<div class="flex gap-3 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">'
        + '<button onclick="editComment(\'' + c._id + '\')" class="text-xs text-blue-500 hover:underline font-medium">Edit</button>'
        + '<button onclick="deleteComment(\'' + c._id + '\')" class="text-xs text-red-500 hover:underline font-medium">Delete</button>'
        + '</div>'
      : '')
    + '</div></div>';
}

/** Wire up the comment form submit, char counter, and load-more button. */
function setupCommentForm() {
  const loginPrompt = document.getElementById('comment-login-prompt');
  const form        = document.getElementById('comment-form');
  const textarea    = document.getElementById('comment-textarea');
  const charCount   = document.getElementById('char-count');
  const submitBtn   = document.getElementById('submit-comment-btn');
  const loadMoreBtn = document.getElementById('load-more-btn');

  if (!isLoggedIn()) {
    if (loginPrompt) loginPrompt.classList.remove('hidden');
    if (form)        form.classList.add('hidden');
  } else {
    if (loginPrompt) loginPrompt.classList.add('hidden');
    if (form)        form.classList.remove('hidden');
  }

  if (textarea && charCount) {
    textarea.addEventListener('input', function() {
      charCount.textContent = textarea.value.length + ' / 1000';
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', async function() {
      const content = textarea ? textarea.value.trim() : '';
      if (!content) { showToast('Comment cannot be empty.', 'error'); return; }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Posting...';
      try {
        await apiFetch('/api/recipes/' + _recipeId + '/comments', {
          method: 'POST',
          body: JSON.stringify({ content: content }),
        });
        if (textarea)   textarea.value = '';
        if (charCount)  charCount.textContent = '0 / 1000';
        _commentPage = 1;
        await loadComments(false);
        showToast('Comment posted!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Post Comment';
      }
    });
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', async function() {
      _commentPage++;
      await loadComments(true);
    });
  }
}

/** Edit a comment inline using a prompt. */
async function editComment(commentId) {
  const textEl  = document.getElementById('comment-text-' + commentId);
  const current = textEl ? textEl.textContent.trim() : '';
  const newText = prompt('Edit your comment:', current);
  if (!newText || newText.trim() === current) return;
  try {
    await apiFetch('/api/recipes/' + commentId, {
      method: 'PUT',
      body: JSON.stringify({ content: newText.trim() }),
    });
    _commentPage = 1;
    await loadComments(false);
    showToast('Comment updated.', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

/** Delete a comment after confirmation. */
async function deleteComment(commentId) {
  if (!confirm('Are you sure you want to delete this comment?')) return;
  try {
    await apiFetch('/api/recipes/' + commentId, { method: 'DELETE' });
    _commentPage = 1;
    await loadComments(false);
    showToast('Comment deleted.', 'info');
  } catch (err) {
    showToast(err.message, 'error');
  }
}
