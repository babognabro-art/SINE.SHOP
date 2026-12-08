/*=============================================================
  SINE.SHOP — Sélecteur de pays/indicatif avec recherche
  ==============================================================
  Remplace les listes déroulantes natives à ~22 pays codés en dur
  (jamais cherchables au clavier au-delà du premier caractère, et
  cassées par l'emoji drapeau qui précède le texte visible) par un
  vrai composant recherchable, plus de 100 pays, drapeau + nom +
  indicatif. Le <select> d'origine est conservé (masqué) pour ne
  RIEN casser du code de soumission existant qui lit
  document.getElementById('phoneCode').value — seul l'habillage
  visuel change.
=============================================================*/
(function () {
    'use strict';

    // Drapeau SVG (flagcdn) calculé depuis le code ISO2 — plus aucun emoji.
    function flagHtml(c) {
        return '<img class="si-flag" src="https://flagcdn.com/' + c.iso2.toLowerCase() + '.svg" alt="' + c.iso2 + '" loading="lazy">';
    }

    // Liste large (150+ pays) — nom en français, indicatif, ISO2.
    const SINE_COUNTRIES = [
        { iso2: 'CI', name: 'Côte d\'Ivoire', dial: '+225' },
        { iso2: 'SN', name: 'Sénégal', dial: '+221' },
        { iso2: 'ML', name: 'Mali', dial: '+223' },
        { iso2: 'BF', name: 'Burkina Faso', dial: '+226' },
        { iso2: 'NE', name: 'Niger', dial: '+227' },
        { iso2: 'TG', name: 'Togo', dial: '+228' },
        { iso2: 'BJ', name: 'Bénin', dial: '+229' },
        { iso2: 'GN', name: 'Guinée', dial: '+224' },
        { iso2: 'GW', name: 'Guinée-Bissau', dial: '+245' },
        { iso2: 'GH', name: 'Ghana', dial: '+233' },
        { iso2: 'NG', name: 'Nigeria', dial: '+234' },
        { iso2: 'CM', name: 'Cameroun', dial: '+237' },
        { iso2: 'GA', name: 'Gabon', dial: '+241' },
        { iso2: 'CG', name: 'Congo-Brazzaville', dial: '+242' },
        { iso2: 'CD', name: 'RD Congo', dial: '+243' },
        { iso2: 'TD', name: 'Tchad', dial: '+235' },
        { iso2: 'CF', name: 'Centrafrique', dial: '+236' },
        { iso2: 'MR', name: 'Mauritanie', dial: '+222' },
        { iso2: 'LR', name: 'Liberia', dial: '+231' },
        { iso2: 'SL', name: 'Sierra Leone', dial: '+232' },
        { iso2: 'GM', name: 'Gambie', dial: '+220' },
        { iso2: 'CV', name: 'Cap-Vert', dial: '+238' },
        { iso2: 'ST', name: 'Sao Tomé-et-Principe', dial: '+239' },
        { iso2: 'GQ', name: 'Guinée équatoriale', dial: '+240' },
        { iso2: 'AO', name: 'Angola', dial: '+244' },
        { iso2: 'ZA', name: 'Afrique du Sud', dial: '+27' },
        { iso2: 'NA', name: 'Namibie', dial: '+264' },
        { iso2: 'BW', name: 'Botswana', dial: '+267' },
        { iso2: 'ZW', name: 'Zimbabwe', dial: '+263' },
        { iso2: 'ZM', name: 'Zambie', dial: '+260' },
        { iso2: 'MW', name: 'Malawi', dial: '+265' },
        { iso2: 'MZ', name: 'Mozambique', dial: '+258' },
        { iso2: 'MG', name: 'Madagascar', dial: '+261' },
        { iso2: 'MU', name: 'Maurice', dial: '+230' },
        { iso2: 'SC', name: 'Seychelles', dial: '+248' },
        { iso2: 'KM', name: 'Comores', dial: '+269' },
        { iso2: 'DJ', name: 'Djibouti', dial: '+253' },
        { iso2: 'SO', name: 'Somalie', dial: '+252' },
        { iso2: 'ET', name: 'Éthiopie', dial: '+251' },
        { iso2: 'ER', name: 'Érythrée', dial: '+291' },
        { iso2: 'SD', name: 'Soudan', dial: '+249' },
        { iso2: 'SS', name: 'Soudan du Sud', dial: '+211' },
        { iso2: 'KE', name: 'Kenya', dial: '+254' },
        { iso2: 'UG', name: 'Ouganda', dial: '+256' },
        { iso2: 'TZ', name: 'Tanzanie', dial: '+255' },
        { iso2: 'RW', name: 'Rwanda', dial: '+250' },
        { iso2: 'BI', name: 'Burundi', dial: '+257' },
        { iso2: 'EG', name: 'Égypte', dial: '+20' },
        { iso2: 'LY', name: 'Libye', dial: '+218' },
        { iso2: 'TN', name: 'Tunisie', dial: '+216' },
        { iso2: 'DZ', name: 'Algérie', dial: '+213' },
        { iso2: 'MA', name: 'Maroc', dial: '+212' },
        { iso2: 'FR', name: 'France', dial: '+33' },
        { iso2: 'BE', name: 'Belgique', dial: '+32' },
        { iso2: 'CH', name: 'Suisse', dial: '+41' },
        { iso2: 'LU', name: 'Luxembourg', dial: '+352' },
        { iso2: 'DE', name: 'Allemagne', dial: '+49' },
        { iso2: 'AT', name: 'Autriche', dial: '+43' },
        { iso2: 'NL', name: 'Pays-Bas', dial: '+31' },
        { iso2: 'GB', name: 'Royaume-Uni', dial: '+44' },
        { iso2: 'IE', name: 'Irlande', dial: '+353' },
        { iso2: 'IT', name: 'Italie', dial: '+39' },
        { iso2: 'ES', name: 'Espagne', dial: '+34' },
        { iso2: 'PT', name: 'Portugal', dial: '+351' },
        { iso2: 'GR', name: 'Grèce', dial: '+30' },
        { iso2: 'PL', name: 'Pologne', dial: '+48' },
        { iso2: 'RO', name: 'Roumanie', dial: '+40' },
        { iso2: 'BG', name: 'Bulgarie', dial: '+359' },
        { iso2: 'HU', name: 'Hongrie', dial: '+36' },
        { iso2: 'CZ', name: 'Tchéquie', dial: '+420' },
        { iso2: 'SK', name: 'Slovaquie', dial: '+421' },
        { iso2: 'SE', name: 'Suède', dial: '+46' },
        { iso2: 'NO', name: 'Norvège', dial: '+47' },
        { iso2: 'DK', name: 'Danemark', dial: '+45' },
        { iso2: 'FI', name: 'Finlande', dial: '+358' },
        { iso2: 'IS', name: 'Islande', dial: '+354' },
        { iso2: 'RU', name: 'Russie', dial: '+7' },
        { iso2: 'UA', name: 'Ukraine', dial: '+380' },
        { iso2: 'TR', name: 'Turquie', dial: '+90' },
        { iso2: 'CY', name: 'Chypre', dial: '+357' },
        { iso2: 'MT', name: 'Malte', dial: '+356' },
        { iso2: 'HR', name: 'Croatie', dial: '+385' },
        { iso2: 'RS', name: 'Serbie', dial: '+381' },
        { iso2: 'AL', name: 'Albanie', dial: '+355' },
        { iso2: 'US', name: 'États-Unis', dial: '+1' },
        { iso2: 'CA', name: 'Canada', dial: '+1' },
        { iso2: 'MX', name: 'Mexique', dial: '+52' },
        { iso2: 'BR', name: 'Brésil', dial: '+55' },
        { iso2: 'AR', name: 'Argentine', dial: '+54' },
        { iso2: 'CL', name: 'Chili', dial: '+56' },
        { iso2: 'CO', name: 'Colombie', dial: '+57' },
        { iso2: 'PE', name: 'Pérou', dial: '+51' },
        { iso2: 'VE', name: 'Venezuela', dial: '+58' },
        { iso2: 'EC', name: 'Équateur', dial: '+593' },
        { iso2: 'BO', name: 'Bolivie', dial: '+591' },
        { iso2: 'PY', name: 'Paraguay', dial: '+595' },
        { iso2: 'UY', name: 'Uruguay', dial: '+598' },
        { iso2: 'CU', name: 'Cuba', dial: '+53' },
        { iso2: 'DO', name: 'Rép. dominicaine', dial: '+1' },
        { iso2: 'HT', name: 'Haïti', dial: '+509' },
        { iso2: 'JM', name: 'Jamaïque', dial: '+1' },
        { iso2: 'PA', name: 'Panama', dial: '+507' },
        { iso2: 'CR', name: 'Costa Rica', dial: '+506' },
        { iso2: 'GT', name: 'Guatemala', dial: '+502' },
        { iso2: 'HN', name: 'Honduras', dial: '+504' },
        { iso2: 'SV', name: 'Salvador', dial: '+503' },
        { iso2: 'NI', name: 'Nicaragua', dial: '+505' },
        { iso2: 'CN', name: 'Chine', dial: '+86' },
        { iso2: 'JP', name: 'Japon', dial: '+81' },
        { iso2: 'KR', name: 'Corée du Sud', dial: '+82' },
        { iso2: 'IN', name: 'Inde', dial: '+91' },
        { iso2: 'PK', name: 'Pakistan', dial: '+92' },
        { iso2: 'BD', name: 'Bangladesh', dial: '+880' },
        { iso2: 'LK', name: 'Sri Lanka', dial: '+94' },
        { iso2: 'NP', name: 'Népal', dial: '+977' },
        { iso2: 'ID', name: 'Indonésie', dial: '+62' },
        { iso2: 'MY', name: 'Malaisie', dial: '+60' },
        { iso2: 'SG', name: 'Singapour', dial: '+65' },
        { iso2: 'TH', name: 'Thaïlande', dial: '+66' },
        { iso2: 'VN', name: 'Vietnam', dial: '+84' },
        { iso2: 'PH', name: 'Philippines', dial: '+63' },
        { iso2: 'KH', name: 'Cambodge', dial: '+855' },
        { iso2: 'LA', name: 'Laos', dial: '+856' },
        { iso2: 'MM', name: 'Myanmar', dial: '+95' },
        { iso2: 'MN', name: 'Mongolie', dial: '+976' },
        { iso2: 'AE', name: 'Émirats arabes unis', dial: '+971' },
        { iso2: 'SA', name: 'Arabie saoudite', dial: '+966' },
        { iso2: 'QA', name: 'Qatar', dial: '+974' },
        { iso2: 'KW', name: 'Koweït', dial: '+965' },
        { iso2: 'BH', name: 'Bahreïn', dial: '+973' },
        { iso2: 'OM', name: 'Oman', dial: '+968' },
        { iso2: 'JO', name: 'Jordanie', dial: '+962' },
        { iso2: 'LB', name: 'Liban', dial: '+961' },
        { iso2: 'IQ', name: 'Irak', dial: '+964' },
        { iso2: 'IR', name: 'Iran', dial: '+98' },
        { iso2: 'IL', name: 'Israël', dial: '+972' },
        { iso2: 'PS', name: 'Palestine', dial: '+970' },
        { iso2: 'YE', name: 'Yémen', dial: '+967' },
        { iso2: 'SY', name: 'Syrie', dial: '+963' },
        { iso2: 'AF', name: 'Afghanistan', dial: '+93' },
        { iso2: 'KZ', name: 'Kazakhstan', dial: '+7' },
        { iso2: 'UZ', name: 'Ouzbékistan', dial: '+998' },
        { iso2: 'AZ', name: 'Azerbaïdjan', dial: '+994' },
        { iso2: 'GE', name: 'Géorgie', dial: '+995' },
        { iso2: 'AM', name: 'Arménie', dial: '+374' },
        { iso2: 'AU', name: 'Australie', dial: '+61' },
        { iso2: 'NZ', name: 'Nouvelle-Zélande', dial: '+64' },
        { iso2: 'FJ', name: 'Fidji', dial: '+679' },
    ];

    // Style injecté une seule fois, quelle que soit la page.
    function injectStyleOnce() {
        if (document.getElementById('sineCountryPickerStyle')) return;
        const style = document.createElement('style');
        style.id = 'sineCountryPickerStyle';
        style.textContent = `
            .sine-country-picker { position: relative; }
            .scp-display {
                display: flex; align-items: center; gap: 6px;
                padding: 0.65rem 0.7rem; border-radius: 12px;
                border: 1px solid #d1d9e6; background: #1a2436;
    border-color: rgba(255,255,255,0.15);
    color: #e2e8f0;
                cursor: pointer; user-select: none; min-width: 92px;
                font-size: 0.95rem;
            }
            .scp-display i { margin-left: auto; font-size: 0.7rem; color: #94a3b8; }
            .scp-dropdown {
                position: absolute; top: calc(100% + 6px); left: 0; z-index: 999999;
                width: 280px; max-width: 88vw; background: #fff; border-radius: 14px;
                box-shadow: 0 12px 32px rgba(0,0,0,0.18); border: 1px solid #eef2f6;
                overflow: hidden;
            }
            .scp-list { max-height: 240px; overflow-y: auto; }
            .scp-item {
                display: flex; align-items: center; gap: 8px; padding: 0.55rem 0.9rem;
                cursor: pointer; font-size: 0.85rem;
            }
            .scp-item:hover { background: #f1f5fb; }
            .scp-item-name { flex: 1; color: #2f3a4a; }
            .scp-item-dial { color: #94a3b8; font-size: 0.78rem; }
            .scp-empty { padding: 1rem; text-align: center; color: #94a3b8; font-size: 0.82rem; }
        `;
        document.head.appendChild(style);
    }

    // Transforme un <select id="X"> existant (ou en crée un si absent) en
    // sélecteur de pays/indicatif recherchable, plus de 100 pays. Le select
    // d'origine reste dans le DOM (masqué) : tout code qui lit
    // document.getElementById('X').value continue de fonctionner sans
    // aucune modification.
    function attachCountryPicker(selectId, opts) {
        opts = opts || {};
        injectStyleOnce();

        let select = document.getElementById(selectId);
        if (!select) return null;

        select.innerHTML = '';
        SINE_COUNTRIES.forEach(function (c) {
            const opt = document.createElement('option');
            opt.value = c.dial;
            opt.textContent = c.iso2 + ' ' + c.dial + ' (' + c.name + ')';
            opt.dataset.iso2 = c.iso2;
            select.appendChild(opt);
        });
        select.style.display = 'none';

        const wrapper = document.createElement('div');
        wrapper.className = 'sine-country-picker';
        wrapper.innerHTML =
            '<div class="scp-display" tabindex="0">' +
                '<span class="scp-flag"></span><span class="scp-dial"></span>' +
                '<i class="fa-solid fa-chevron-down"></i>' +
            '</div>' +
            '<div class="scp-dropdown" style="display:none;">' +
                '<div class="scp-list"></div>' +
            '</div>';
        select.parentNode.insertBefore(wrapper, select.nextSibling);

        const display = wrapper.querySelector('.scp-display');
        const dropdown = wrapper.querySelector('.scp-dropdown');
        const list = wrapper.querySelector('.scp-list');

        // Recherche retirée volontairement (demande explicite de
        // l'utilisateur) — taper un indicatif au clavier ne fonctionnait
        // pas de façon fiable (ex: "+33" + Entrée restait bloqué sur
        // +225). La liste complète (déjà triée alphabétiquement) s'affiche
        // systématiquement, l'utilisateur fait défiler pour trouver son
        // pays — plus simple et plus prévisible qu'une recherche buguée.
        function renderList() {
            list.innerHTML = '';
            SINE_COUNTRIES.forEach(function (c) {
                const item = document.createElement('div');
                item.className = 'scp-item';
                item.innerHTML = '<span>' + flagHtml(c) + '</span>' +
                    '<span class="scp-item-name">' + c.name + '</span>' +
                    '<span class="scp-item-dial">' + c.dial + '</span>';
                item.addEventListener('click', function () {
                    select.value = c.dial;
                    updateDisplay(c);
                    dropdown.style.display = 'none';
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                });
                list.appendChild(item);
            });
        }

        function updateDisplay(c) {
            display.querySelector('.scp-flag').innerHTML = flagHtml(c);
            display.querySelector('.scp-dial').textContent = c.dial;
        }

        display.addEventListener('click', function () {
            const opening = dropdown.style.display === 'none';
            dropdown.style.display = opening ? 'block' : 'none';
            if (opening) renderList();
        });
        document.addEventListener('click', function (e) {
            if (!wrapper.contains(e.target)) dropdown.style.display = 'none';
        });

        // Sélection par défaut — Côte d'Ivoire sauf indication contraire.
        const defaultIso2 = opts.defaultIso2 || 'CI';
        const defaultCountry = SINE_COUNTRIES.find(function (c) { return c.iso2 === defaultIso2; }) || SINE_COUNTRIES[0];
        select.value = defaultCountry.dial;
        updateDisplay(defaultCountry);

        return { select: select, setByIso2: function (iso2) {
            const c = SINE_COUNTRIES.find(function (x) { return x.iso2 === iso2; });
            if (c) { select.value = c.dial; updateDisplay(c); }
        } };
    }

    // Tri alphabétique par nom (demande explicite : "tous les pays
    // s'affichent par ordre alphabétique") — la sélection par défaut
    // (Côte d'Ivoire) reste indépendante de cet ordre d'affichage.
    SINE_COUNTRIES.sort(function (a, b) { return a.name.localeCompare(b.name, 'fr'); });

    window.SINE_COUNTRIES = SINE_COUNTRIES;
    window.SineAttachCountryPicker = attachCountryPicker;
})();
