// ---------- Job-Art Dropdown: Minijob / Ferienjob / Praktikum ----------
const JOB_KIND_OPTIONS = [
    { value: 'minijob', label: 'Minijob', emoji: '💼' },
    { value: 'ferienjob', label: 'Ferienjob', emoji: '🏖️' },
    { value: 'praktikum', label: 'Praktikum', emoji: '🎓' }
];

function getJobKindLabel(value) {
    const found = JOB_KIND_OPTIONS.find(x => x.value === value);
    return found ? `${found.emoji} ${found.label}` : '💼 Minijob';
}

function jobKindSelectMarkup(selected = 'minijob') {
    return `<label class="form-label job-kind-label" for="job-kind">Job-Art</label>
        <select id="job-kind" class="form-input job-kind-select" onchange="saveJobDraft?.()">
            ${JOB_KIND_OPTIONS.map(opt => `<option value="${opt.value}" ${opt.value === selected ? 'selected' : ''}>${opt.emoji} ${opt.label}</option>`).join('')}
        </select>`;
}

function injectJobKindSelect() {
    if (document.getElementById('job-kind')) return;
    const typeSelector = document.querySelector('.job-type-selector');
    const titleInput = document.getElementById('job-title');
    const selected = (() => {
        try {
            const key = currentUser ? `mf_job_draft_${currentUser.uid}` : 'mf_job_draft_guest';
            const draft = JSON.parse(localStorage.getItem(key) || 'null');
            return draft?.jobKind || 'minijob';
        } catch(e) { return 'minijob'; }
    })();

    if (typeSelector) {
        typeSelector.insertAdjacentHTML('afterend', jobKindSelectMarkup(selected));
    } else if (titleInput) {
        titleInput.insertAdjacentHTML('beforebegin', jobKindSelectMarkup(selected));
    }
}

if (typeof showCreateJobScreen === 'function' && !showCreateJobScreen.__jobKindWrapped) {
    const oldShowCreateJobScreenJobKind = showCreateJobScreen;
    showCreateJobScreen = function() {
        const result = oldShowCreateJobScreenJobKind.apply(this, arguments);
        setTimeout(() => {
            injectJobKindSelect();
            const select = document.getElementById('job-kind');
            if (select && !select.__jobKindDraftBound) {
                select.__jobKindDraftBound = true;
                select.addEventListener('change', () => saveJobDraft?.());
            }
        }, 80);
        return result;
    };
    showCreateJobScreen.__jobKindWrapped = true;
}

// Draft-Funktionen erweitern, falls vorhanden.
if (typeof saveJobDraft === 'function' && !saveJobDraft.__jobKindWrapped) {
    const oldSaveJobDraftKind = saveJobDraft;
    saveJobDraft = function() {
        oldSaveJobDraftKind.apply(this, arguments);
        try {
            const key = currentUser ? `mf_job_draft_${currentUser.uid}` : 'mf_job_draft_guest';
            const draft = JSON.parse(localStorage.getItem(key) || '{}');
            draft.jobKind = document.getElementById('job-kind')?.value || draft.jobKind || 'minijob';
            localStorage.setItem(key, JSON.stringify(draft));
        } catch(e) {}
    };
    saveJobDraft.__jobKindWrapped = true;
}

if (typeof restoreJobDraft === 'function' && !restoreJobDraft.__jobKindWrapped) {
    const oldRestoreJobDraftKind = restoreJobDraft;
    restoreJobDraft = function() {
        oldRestoreJobDraftKind.apply(this, arguments);
        setTimeout(() => {
            injectJobKindSelect();
            try {
                const key = currentUser ? `mf_job_draft_${currentUser.uid}` : 'mf_job_draft_guest';
                const draft = JSON.parse(localStorage.getItem(key) || 'null');
                const select = document.getElementById('job-kind');
                if (select && draft?.jobKind) select.value = draft.jobKind;
            } catch(e) {}
        }, 30);
    };
    restoreJobDraft.__jobKindWrapped = true;
}

// createJob komplett erweitern, damit jobKind sicher in Firestore landet.
if (typeof createJob === 'function' && !createJob.__jobKindWrapped) {
    createJob = async function() {
        if (typeof requireAuth === 'function' && !requireAuth('Jobs zu erstellen')) return;

        injectJobKindSelect();

        const ttl = document.getElementById('job-title')?.value.trim();
        let cat = document.getElementById('job-category')?.value;
        const customCat = document.getElementById('custom-category')?.value.trim();
        const desc = document.getElementById('job-description')?.value.trim();
        const loc = document.getElementById('job-location')?.value.trim();
        const payRaw = document.getElementById('job-payment')?.value.trim();
        const jobKind = document.getElementById('job-kind')?.value || 'minijob';

        if (cat === 'Eigene...' && customCat) {
            cat = customCat;
            if (typeof getCustomCategories === 'function' && typeof saveCustomCategories === 'function') {
                const list = getCustomCategories();
                if (!list.includes(cat)) {
                    list.push(cat);
                    saveCustomCategories(list);
                }
            }
        }

        if (!ttl || !cat || !desc || !loc || !payRaw || !jobKind) {
            showToast('Alle Felder ausfüllen');
            return;
        }

        if (typeof validateUserTextFields === 'function') {
            const safe = validateUserTextFields({
                Titel: ttl,
                Kategorie: cat,
                Beschreibung: desc,
                Ort: loc,
                'Job-Art': getJobKindLabel(jobKind)
            });
            if (!safe.ok) {
                showToast(safe.message);
                return;
            }
        }

        let paymentValue = payRaw;
        let paymentLimit = null;
        if (typeof validatePaymentInput === 'function') {
            const payment = validatePaymentInput(payRaw);
            if (!payment.ok) {
                showToast(payment.message);
                return;
            }
            paymentValue = payment.amount;
            paymentLimit = payment.limit || window.MINIJOB_LIMIT_STATE?.monthlyLimitEuro || null;
        }

        let coords = null;
        if (typeof getSelectedAddressCoords === 'function') coords = getSelectedAddressCoords('job-location');
        if (!coords && typeof geocodeAddress === 'function') coords = await geocodeAddress(loc);
        if (!coords && typeof getRandomPointInCity === 'function') coords = await getRandomPointInCity(loc);
        coords = coords || { lat: 51.8909, lng: 10.1780, displayName: loc || 'Seesen' };

        await db.collection('jobs').add({
            title: ttl,
            category: cat,
            description: desc,
            location: coords.displayName || loc,
            payment: paymentValue,
            paymentLimit,
            lat: coords.lat,
            lng: coords.lng,
            createdBy: currentUser.uid,
            creatorName: currentUser.name || currentUser.displayName || currentUser.email || 'Unbekannt',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'offen',
            views: 0,
            viewedBy: {},
            ratings: {},
            archived: false,
            jobType: selectedJobType || 'offer',
            jobKind: jobKind,
            jobKindLabel: getJobKindLabel(jobKind).replace(/^.+?\s/, '')
        });

        try {
            const key = currentUser ? `mf_job_draft_${currentUser.uid}` : 'mf_job_draft_guest';
            localStorage.removeItem(key);
        } catch(e) {}

        showToast('Job erstellt');
        navigateTo('jobs');
    };
    createJob.__jobKindWrapped = true;
}

// Jobkarten um Badge ergänzen.
if (typeof renderJobCard === 'function' && !renderJobCard.__jobKindWrapped) {
    const oldRenderJobCardKind = renderJobCard;
    renderJobCard = function(id, j) {
        let html = oldRenderJobCardKind.apply(this, arguments);
        const badge = `<span class="job-kind-badge">${getJobKindLabel(j.jobKind || 'minijob')}</span>`;
        if (html.includes('class="badge-line"') && !html.includes('job-kind-badge')) {
            html = html.replace('</div>\n        <p class="job-desc">', `${badge}</div>\n        <p class="job-desc">`);
        }
        return html;
    };
    renderJobCard.__jobKindWrapped = true;
}

// Detailseite um Job-Art ergänzen.
if (typeof showJobDetailScreen === 'function' && !showJobDetailScreen.__jobKindWrapped) {
    const oldShowJobDetailScreenKind = showJobDetailScreen;
    showJobDetailScreen = async function(jobId) {
        await oldShowJobDetailScreenKind.apply(this, arguments);
        setTimeout(async () => {
            try {
                if (document.querySelector('.detail-job-kind')) return;
                const doc = await db.collection('jobs').doc(jobId).get();
                const job = doc.data();
                const grid = document.querySelector('.detail-grid');
                if (grid) {
                    grid.insertAdjacentHTML('afterbegin', `<p class="detail-job-kind">🏷️ Job-Art: ${escapeHtml(getJobKindLabel(job?.jobKind || 'minijob'))}</p>`);
                }
            } catch(e) {}
        }, 80);
    };
    showJobDetailScreen.__jobKindWrapped = true;
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('job-title')) injectJobKindSelect();
});
