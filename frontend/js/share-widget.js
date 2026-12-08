// =========================================================
// SINE.SHOP — PARTAGE DE FICHE PRODUIT
// Fonction unique réutilisée sur toutes les pages produits (collections,
// search, categorie, chaussures, montres, vetements, sport, sineguy) —
// Web Share API sur mobile (ouvre le sélecteur natif WhatsApp/SMS/etc.),
// repli presse-papiers partout ailleurs.
// =========================================================
(function() {
    'use strict';

    function notify(msg, type) {
        if (typeof window.showNotification === 'function') { window.showNotification(msg, type); return; }
        if (typeof window.showToast === 'function') { window.showToast(msg, type); return; }
    }

    window.shareProduct = async function(id, cardEl) {
        const url = `${window.location.origin}/collections?produit=${id}`;
        // Le nom n'est jamais passé en argument (risque d'apostrophes dans le
        // titre du produit cassant l'attribut onclick) — récupéré depuis la
        // carte cliquée elle-même si possible, sinon titre générique.
        let title = 'Produit SINE.SH♡P';
        if (cardEl) {
            const titleEl = cardEl.closest('.product, .product-card, .cat-card')?.querySelector('h3, .product-title, .cat-title');
            if (titleEl && titleEl.textContent.trim()) title = titleEl.textContent.trim();
        }

        if (navigator.share) {
            try {
                await navigator.share({ title, text: `Regarde ce produit sur SINE.SH♡P : ${title}`, url });
            } catch (e) {
                // L'utilisateur a annulé le partage natif — pas une erreur à signaler.
            }
            return;
        }

        try {
            await navigator.clipboard.writeText(url);
            notify('Lien du produit copié !', 'success');
        } catch (e) {
            notify(url, 'info');
        }
    };

    // =====================================================
    // SIGNALEMENT (produit, avis, message, utilisateur)
    // Envoie un signalement à la modération (POST /reports).
    // =====================================================
    const REPORT_REASONS = [
        ['fraud', 'Arnaque ou contrefaçon'],
        ['inappropriate_content', 'Contenu inapproprié'],
        ['spam', 'Spam ou publicité trompeuse'],
        ['harassment', 'Harcèlement'],
        ['other', 'Autre'],
    ];

    function injectReportStyles() {
        if (document.getElementById('sineReportStyles')) return;
        const st = document.createElement('style');
        st.id = 'sineReportStyles';
        st.textContent = `
            .sine-report-link{background:none;border:none;color:#94a3b8;font-size:.82rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.35rem;padding:.4rem;}
            .sine-report-link:hover{color:#ff2d55;}
            .sine-report-overlay{position:fixed;inset:0;background:rgba(6,20,43,.55);display:flex;align-items:flex-end;justify-content:center;z-index:10050;}
            @media(min-width:640px){.sine-report-overlay{align-items:center;}}
            .sine-report-sheet{background:#fff;color:#0b1937;width:100%;max-width:420px;border-radius:22px 22px 0 0;padding:1.3rem;font-family:'Outfit',sans-serif;}
            @media(min-width:640px){.sine-report-sheet{border-radius:22px;}}
            .sine-report-sheet h3{font-family:'Cormorant Garamond',serif;font-size:1.4rem;margin:0 0 .8rem;display:flex;gap:.4rem;align-items:center;}
            .sine-report-sheet label{display:flex;gap:.55rem;align-items:center;padding:.55rem .2rem;border-bottom:1px solid #eef2f7;cursor:pointer;}
            .sine-report-sheet textarea{width:100%;margin-top:.8rem;border:1px solid #cbd5e1;border-radius:12px;padding:.6rem;font:inherit;min-height:70px;box-sizing:border-box;}
            .sine-report-actions{display:flex;gap:.6rem;margin-top:1rem;}
            .sine-report-actions button{flex:1;padding:.7rem;border-radius:12px;border:none;font-weight:600;cursor:pointer;font:inherit;}
            .sine-report-send{background:#ff2d55;color:#fff;}
            .sine-report-cancel{background:#f1f5f9;color:#0b1937;}
        `;
        document.head.appendChild(st);
    }

    window.reportContent = function(targetType, targetId) {
        const user = (() => { try { return JSON.parse(localStorage.getItem('sineUser') || 'null'); } catch (e) { return null; } })();
        if (!user || !localStorage.getItem('sineToken')) {
            notify('Connectez-vous pour signaler un contenu.', 'error');
            window.location.href = '/connexion?redirect=' + encodeURIComponent(location.pathname + location.search);
            return;
        }
        injectReportStyles();
        const overlay = document.createElement('div');
        overlay.className = 'sine-report-overlay';
        overlay.innerHTML = `
            <form class="sine-report-sheet" role="dialog" aria-modal="true" aria-labelledby="sineReportTitle">
                <h3 id="sineReportTitle"><svg class="si" aria-hidden="true"><use href="/icons.svg#i-flag"></use></svg> Signaler</h3>
                ${REPORT_REASONS.map(([v, l], i) => `<label><input type="radio" name="reason" value="${v}" ${i === 0 ? 'checked' : ''}> ${l}</label>`).join('')}
                <textarea name="details" maxlength="1000" placeholder="Précisez (facultatif)"></textarea>
                <div class="sine-report-actions">
                    <button type="button" class="sine-report-cancel">Annuler</button>
                    <button type="submit" class="sine-report-send">Envoyer</button>
                </div>
            </form>`;
        const close = () => overlay.remove();
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        overlay.querySelector('.sine-report-cancel').addEventListener('click', close);
        overlay.querySelector('form').addEventListener('submit', async e => {
            e.preventDefault();
            const f = e.target;
            const btn = f.querySelector('.sine-report-send');
            btn.disabled = true;
            try {
                await window.SineAPI.createReport(targetType, targetId, f.reason.value, f.details.value.trim());
                close();
                notify('Merci, votre signalement a été transmis à la modération.', 'success');
            } catch (err) {
                btn.disabled = false;
                notify(err.message || "Le signalement n'a pas pu être envoyé.", 'error');
            }
        });
        document.body.appendChild(overlay);
    };
})();
