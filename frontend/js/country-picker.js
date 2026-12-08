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

    // Liste large (150+ pays) — nom en français, indicatif, ISO2, drapeau.
    const SINE_COUNTRIES = [
        { iso2: 'CI', name: 'Côte d\'Ivoire', dial: '+225', flag: '<img class="si-flag" src="https://flagcdn.com/ci.svg" alt="CI" loading="lazy">' },
        { iso2: 'SN', name: 'Sénégal', dial: '+221', flag: '<img class="si-flag" src="https://flagcdn.com/sn.svg" alt="SN" loading="lazy">' },
        { iso2: 'ML', name: 'Mali', dial: '+223', flag: '<img class="si-flag" src="https://flagcdn.com/ml.svg" alt="ML" loading="lazy">' },
        { iso2: 'BF', name: 'Burkina Faso', dial: '+226', flag: '<img class="si-flag" src="https://flagcdn.com/bf.svg" alt="BF" loading="lazy">' },
        { iso2: 'NE', name: 'Niger', dial: '+227', flag: '<img class="si-flag" src="https://flagcdn.com/ne.svg" alt="NE" loading="lazy">' },
        { iso2: 'TG', name: 'Togo', dial: '+228', flag: '<img class="si-flag" src="https://flagcdn.com/tg.svg" alt="TG" loading="lazy">' },
        { iso2: 'BJ', name: 'Bénin', dial: '+229', flag: '<img class="si-flag" src="https://flagcdn.com/bj.svg" alt="BJ" loading="lazy">' },
        { iso2: 'GN', name: 'Guinée', dial: '+224', flag: '<img class="si-flag" src="https://flagcdn.com/gn.svg" alt="GN" loading="lazy">' },
        { iso2: 'GW', name: 'Guinée-Bissau', dial: '+245', flag: '<img class="si-flag" src="https://flagcdn.com/gw.svg" alt="GW" loading="lazy">' },
        { iso2: 'GH', name: 'Ghana', dial: '+233', flag: '<img class="si-flag" src="https://flagcdn.com/gh.svg" alt="GH" loading="lazy">' },
        { iso2: 'NG', name: 'Nigeria', dial: '+234', flag: '<img class="si-flag" src="https://flagcdn.com/ng.svg" alt="NG" loading="lazy">' },
        { iso2: 'CM', name: 'Cameroun', dial: '+237', flag: '<img class="si-flag" src="https://flagcdn.com/cm.svg" alt="CM" loading="lazy">' },
        { iso2: 'GA', name: 'Gabon', dial: '+241', flag: '<img class="si-flag" src="https://flagcdn.com/ga.svg" alt="GA" loading="lazy">' },
        { iso2: 'CG', name: 'Congo-Brazzaville', dial: '+242', flag: '<img class="si-flag" src="https://flagcdn.com/cg.svg" alt="CG" loading="lazy">' },
        { iso2: 'CD', name: 'RD Congo', dial: '+243', flag: '<img class="si-flag" src="https://flagcdn.com/cd.svg" alt="CD" loading="lazy">' },
        { iso2: 'TD', name: 'Tchad', dial: '+235', flag: '<img class="si-flag" src="https://flagcdn.com/td.svg" alt="TD" loading="lazy">' },
        { iso2: 'CF', name: 'Centrafrique', dial: '+236', flag: '<img class="si-flag" src="https://flagcdn.com/cf.svg" alt="CF" loading="lazy">' },
        { iso2: 'MR', name: 'Mauritanie', dial: '+222', flag: '<img class="si-flag" src="https://flagcdn.com/mr.svg" alt="MR" loading="lazy">' },
        { iso2: 'LR', name: 'Liberia', dial: '+231', flag: '<img class="si-flag" src="https://flagcdn.com/lr.svg" alt="LR" loading="lazy">' },
        { iso2: 'SL', name: 'Sierra Leone', dial: '+232', flag: '<img class="si-flag" src="https://flagcdn.com/sl.svg" alt="SL" loading="lazy">' },
        { iso2: 'GM', name: 'Gambie', dial: '+220', flag: '<img class="si-flag" src="https://flagcdn.com/gm.svg" alt="GM" loading="lazy">' },
        { iso2: 'CV', name: 'Cap-Vert', dial: '+238', flag: '<img class="si-flag" src="https://flagcdn.com/cv.svg" alt="CV" loading="lazy">' },
        { iso2: 'ST', name: 'Sao Tomé-et-Principe', dial: '+239', flag: '<img class="si-flag" src="https://flagcdn.com/st.svg" alt="ST" loading="lazy">' },
        { iso2: 'GQ', name: 'Guinée équatoriale', dial: '+240', flag: '<img class="si-flag" src="https://flagcdn.com/gq.svg" alt="GQ" loading="lazy">' },
        { iso2: 'AO', name: 'Angola', dial: '+244', flag: '<img class="si-flag" src="https://flagcdn.com/ao.svg" alt="AO" loading="lazy">' },
        { iso2: 'ZA', name: 'Afrique du Sud', dial: '+27', flag: '<img class="si-flag" src="https://flagcdn.com/za.svg" alt="ZA" loading="lazy">' },
        { iso2: 'NA', name: 'Namibie', dial: '+264', flag: '<img class="si-flag" src="https://flagcdn.com/na.svg" alt="NA" loading="lazy">' },
        { iso2: 'BW', name: 'Botswana', dial: '+267', flag: '<img class="si-flag" src="https://flagcdn.com/bw.svg" alt="BW" loading="lazy">' },
        { iso2: 'ZW', name: 'Zimbabwe', dial: '+263', flag: '<img class="si-flag" src="https://flagcdn.com/zw.svg" alt="ZW" loading="lazy">' },
        { iso2: 'ZM', name: 'Zambie', dial: '+260', flag: '<img class="si-flag" src="https://flagcdn.com/zm.svg" alt="ZM" loading="lazy">' },
        { iso2: 'MW', name: 'Malawi', dial: '+265', flag: '<img class="si-flag" src="https://flagcdn.com/mw.svg" alt="MW" loading="lazy">' },
        { iso2: 'MZ', name: 'Mozambique', dial: '+258', flag: '<img class="si-flag" src="https://flagcdn.com/mz.svg" alt="MZ" loading="lazy">' },
        { iso2: 'MG', name: 'Madagascar', dial: '+261', flag: '<img class="si-flag" src="https://flagcdn.com/mg.svg" alt="MG" loading="lazy">' },
        { iso2: 'MU', name: 'Maurice', dial: '+230', flag: '<img class="si-flag" src="https://flagcdn.com/mu.svg" alt="MU" loading="lazy">' },
        { iso2: 'SC', name: 'Seychelles', dial: '+248', flag: '<img class="si-flag" src="https://flagcdn.com/sc.svg" alt="SC" loading="lazy">' },
        { iso2: 'KM', name: 'Comores', dial: '+269', flag: '<img class="si-flag" src="https://flagcdn.com/km.svg" alt="KM" loading="lazy">' },
        { iso2: 'DJ', name: 'Djibouti', dial: '+253', flag: '<img class="si-flag" src="https://flagcdn.com/dj.svg" alt="DJ" loading="lazy">' },
        { iso2: 'SO', name: 'Somalie', dial: '+252', flag: '<img class="si-flag" src="https://flagcdn.com/so.svg" alt="SO" loading="lazy">' },
        { iso2: 'ET', name: 'Éthiopie', dial: '+251', flag: '<img class="si-flag" src="https://flagcdn.com/et.svg" alt="ET" loading="lazy">' },
        { iso2: 'ER', name: 'Érythrée', dial: '+291', flag: '<img class="si-flag" src="https://flagcdn.com/er.svg" alt="ER" loading="lazy">' },
        { iso2: 'SD', name: 'Soudan', dial: '+249', flag: '<img class="si-flag" src="https://flagcdn.com/sd.svg" alt="SD" loading="lazy">' },
        { iso2: 'SS', name: 'Soudan du Sud', dial: '+211', flag: '<img class="si-flag" src="https://flagcdn.com/ss.svg" alt="SS" loading="lazy">' },
        { iso2: 'KE', name: 'Kenya', dial: '+254', flag: '<img class="si-flag" src="https://flagcdn.com/ke.svg" alt="KE" loading="lazy">' },
        { iso2: 'UG', name: 'Ouganda', dial: '+256', flag: '<img class="si-flag" src="https://flagcdn.com/ug.svg" alt="UG" loading="lazy">' },
        { iso2: 'TZ', name: 'Tanzanie', dial: '+255', flag: '<img class="si-flag" src="https://flagcdn.com/tz.svg" alt="TZ" loading="lazy">' },
        { iso2: 'RW', name: 'Rwanda', dial: '+250', flag: '<img class="si-flag" src="https://flagcdn.com/rw.svg" alt="RW" loading="lazy">' },
        { iso2: 'BI', name: 'Burundi', dial: '+257', flag: '<img class="si-flag" src="https://flagcdn.com/bi.svg" alt="BI" loading="lazy">' },
        { iso2: 'EG', name: 'Égypte', dial: '+20', flag: '<img class="si-flag" src="https://flagcdn.com/eg.svg" alt="EG" loading="lazy">' },
        { iso2: 'LY', name: 'Libye', dial: '+218', flag: '<img class="si-flag" src="https://flagcdn.com/ly.svg" alt="LY" loading="lazy">' },
        { iso2: 'TN', name: 'Tunisie', dial: '+216', flag: '<img class="si-flag" src="https://flagcdn.com/tn.svg" alt="TN" loading="lazy">' },
        { iso2: 'DZ', name: 'Algérie', dial: '+213', flag: '<img class="si-flag" src="https://flagcdn.com/dz.svg" alt="DZ" loading="lazy">' },
        { iso2: 'MA', name: 'Maroc', dial: '+212', flag: '<img class="si-flag" src="https://flagcdn.com/ma.svg" alt="MA" loading="lazy">' },
        { iso2: 'FR', name: 'France', dial: '+33', flag: '<img class="si-flag" src="https://flagcdn.com/fr.svg" alt="FR" loading="lazy">' },
        { iso2: 'BE', name: 'Belgique', dial: '+32', flag: '<img class="si-flag" src="https://flagcdn.com/be.svg" alt="BE" loading="lazy">' },
        { iso2: 'CH', name: 'Suisse', dial: '+41', flag: '<img class="si-flag" src="https://flagcdn.com/ch.svg" alt="CH" loading="lazy">' },
        { iso2: 'LU', name: 'Luxembourg', dial: '+352', flag: '<img class="si-flag" src="https://flagcdn.com/lu.svg" alt="LU" loading="lazy">' },
        { iso2: 'DE', name: 'Allemagne', dial: '+49', flag: '<img class="si-flag" src="https://flagcdn.com/de.svg" alt="DE" loading="lazy">' },
        { iso2: 'AT', name: 'Autriche', dial: '+43', flag: '<img class="si-flag" src="https://flagcdn.com/at.svg" alt="AT" loading="lazy">' },
        { iso2: 'NL', name: 'Pays-Bas', dial: '+31', flag: '<img class="si-flag" src="https://flagcdn.com/nl.svg" alt="NL" loading="lazy">' },
        { iso2: 'GB', name: 'Royaume-Uni', dial: '+44', flag: '<img class="si-flag" src="https://flagcdn.com/gb.svg" alt="GB" loading="lazy">' },
        { iso2: 'IE', name: 'Irlande', dial: '+353', flag: '<img class="si-flag" src="https://flagcdn.com/ie.svg" alt="IE" loading="lazy">' },
        { iso2: 'IT', name: 'Italie', dial: '+39', flag: '<img class="si-flag" src="https://flagcdn.com/it.svg" alt="IT" loading="lazy">' },
        { iso2: 'ES', name: 'Espagne', dial: '+34', flag: '<img class="si-flag" src="https://flagcdn.com/es.svg" alt="ES" loading="lazy">' },
        { iso2: 'PT', name: 'Portugal', dial: '+351', flag: '<img class="si-flag" src="https://flagcdn.com/pt.svg" alt="PT" loading="lazy">' },
        { iso2: 'GR', name: 'Grèce', dial: '+30', flag: '<img class="si-flag" src="https://flagcdn.com/gr.svg" alt="GR" loading="lazy">' },
        { iso2: 'PL', name: 'Pologne', dial: '+48', flag: '<img class="si-flag" src="https://flagcdn.com/pl.svg" alt="PL" loading="lazy">' },
        { iso2: 'RO', name: 'Roumanie', dial: '+40', flag: '<img class="si-flag" src="https://flagcdn.com/ro.svg" alt="RO" loading="lazy">' },
        { iso2: 'BG', name: 'Bulgarie', dial: '+359', flag: '<img class="si-flag" src="https://flagcdn.com/bg.svg" alt="BG" loading="lazy">' },
        { iso2: 'HU', name: 'Hongrie', dial: '+36', flag: '<img class="si-flag" src="https://flagcdn.com/hu.svg" alt="HU" loading="lazy">' },
        { iso2: 'CZ', name: 'Tchéquie', dial: '+420', flag: '<img class="si-flag" src="https://flagcdn.com/cz.svg" alt="CZ" loading="lazy">' },
        { iso2: 'SK', name: 'Slovaquie', dial: '+421', flag: '<img class="si-flag" src="https://flagcdn.com/sk.svg" alt="SK" loading="lazy">' },
        { iso2: 'SE', name: 'Suède', dial: '+46', flag: '<img class="si-flag" src="https://flagcdn.com/se.svg" alt="SE" loading="lazy">' },
        { iso2: 'NO', name: 'Norvège', dial: '+47', flag: '<img class="si-flag" src="https://flagcdn.com/no.svg" alt="NO" loading="lazy">' },
        { iso2: 'DK', name: 'Danemark', dial: '+45', flag: '<img class="si-flag" src="https://flagcdn.com/dk.svg" alt="DK" loading="lazy">' },
        { iso2: 'FI', name: 'Finlande', dial: '+358', flag: '<img class="si-flag" src="https://flagcdn.com/fi.svg" alt="FI" loading="lazy">' },
        { iso2: 'IS', name: 'Islande', dial: '+354', flag: '<img class="si-flag" src="https://flagcdn.com/is.svg" alt="IS" loading="lazy">' },
        { iso2: 'RU', name: 'Russie', dial: '+7', flag: '<img class="si-flag" src="https://flagcdn.com/ru.svg" alt="RU" loading="lazy">' },
        { iso2: 'UA', name: 'Ukraine', dial: '+380', flag: '<img class="si-flag" src="https://flagcdn.com/ua.svg" alt="UA" loading="lazy">' },
        { iso2: 'TR', name: 'Turquie', dial: '+90', flag: '<img class="si-flag" src="https://flagcdn.com/tr.svg" alt="TR" loading="lazy">' },
        { iso2: 'CY', name: 'Chypre', dial: '+357', flag: '<img class="si-flag" src="https://flagcdn.com/cy.svg" alt="CY" loading="lazy">' },
        { iso2: 'MT', name: 'Malte', dial: '+356', flag: '<img class="si-flag" src="https://flagcdn.com/mt.svg" alt="MT" loading="lazy">' },
        { iso2: 'HR', name: 'Croatie', dial: '+385', flag: '<img class="si-flag" src="https://flagcdn.com/hr.svg" alt="HR" loading="lazy">' },
        { iso2: 'RS', name: 'Serbie', dial: '+381', flag: '<img class="si-flag" src="https://flagcdn.com/rs.svg" alt="RS" loading="lazy">' },
        { iso2: 'AL', name: 'Albanie', dial: '+355', flag: '<img class="si-flag" src="https://flagcdn.com/al.svg" alt="AL" loading="lazy">' },
        { iso2: 'US', name: 'États-Unis', dial: '+1', flag: '<img class="si-flag" src="https://flagcdn.com/us.svg" alt="US" loading="lazy">' },
        { iso2: 'CA', name: 'Canada', dial: '+1', flag: '<img class="si-flag" src="https://flagcdn.com/ca.svg" alt="CA" loading="lazy">' },
        { iso2: 'MX', name: 'Mexique', dial: '+52', flag: '<img class="si-flag" src="https://flagcdn.com/mx.svg" alt="MX" loading="lazy">' },
        { iso2: 'BR', name: 'Brésil', dial: '+55', flag: '<img class="si-flag" src="https://flagcdn.com/br.svg" alt="BR" loading="lazy">' },
        { iso2: 'AR', name: 'Argentine', dial: '+54', flag: '<img class="si-flag" src="https://flagcdn.com/ar.svg" alt="AR" loading="lazy">' },
        { iso2: 'CL', name: 'Chili', dial: '+56', flag: '<img class="si-flag" src="https://flagcdn.com/cl.svg" alt="CL" loading="lazy">' },
        { iso2: 'CO', name: 'Colombie', dial: '+57', flag: '<img class="si-flag" src="https://flagcdn.com/co.svg" alt="CO" loading="lazy">' },
        { iso2: 'PE', name: 'Pérou', dial: '+51', flag: '<img class="si-flag" src="https://flagcdn.com/pe.svg" alt="PE" loading="lazy">' },
        { iso2: 'VE', name: 'Venezuela', dial: '+58', flag: '<img class="si-flag" src="https://flagcdn.com/ve.svg" alt="VE" loading="lazy">' },
        { iso2: 'EC', name: 'Équateur', dial: '+593', flag: '<img class="si-flag" src="https://flagcdn.com/ec.svg" alt="EC" loading="lazy">' },
        { iso2: 'BO', name: 'Bolivie', dial: '+591', flag: '<img class="si-flag" src="https://flagcdn.com/bo.svg" alt="BO" loading="lazy">' },
        { iso2: 'PY', name: 'Paraguay', dial: '+595', flag: '<img class="si-flag" src="https://flagcdn.com/py.svg" alt="PY" loading="lazy">' },
        { iso2: 'UY', name: 'Uruguay', dial: '+598', flag: '<img class="si-flag" src="https://flagcdn.com/uy.svg" alt="UY" loading="lazy">' },
        { iso2: 'CU', name: 'Cuba', dial: '+53', flag: '<img class="si-flag" src="https://flagcdn.com/cu.svg" alt="CU" loading="lazy">' },
        { iso2: 'DO', name: 'Rép. dominicaine', dial: '+1', flag: '<img class="si-flag" src="https://flagcdn.com/do.svg" alt="DO" loading="lazy">' },
        { iso2: 'HT', name: 'Haïti', dial: '+509', flag: '<img class="si-flag" src="https://flagcdn.com/ht.svg" alt="HT" loading="lazy">' },
        { iso2: 'JM', name: 'Jamaïque', dial: '+1', flag: '<img class="si-flag" src="https://flagcdn.com/jm.svg" alt="JM" loading="lazy">' },
        { iso2: 'PA', name: 'Panama', dial: '+507', flag: '<img class="si-flag" src="https://flagcdn.com/pa.svg" alt="PA" loading="lazy">' },
        { iso2: 'CR', name: 'Costa Rica', dial: '+506', flag: '<img class="si-flag" src="https://flagcdn.com/cr.svg" alt="CR" loading="lazy">' },
        { iso2: 'GT', name: 'Guatemala', dial: '+502', flag: '<img class="si-flag" src="https://flagcdn.com/gt.svg" alt="GT" loading="lazy">' },
        { iso2: 'HN', name: 'Honduras', dial: '+504', flag: '<img class="si-flag" src="https://flagcdn.com/hn.svg" alt="HN" loading="lazy">' },
        { iso2: 'SV', name: 'Salvador', dial: '+503', flag: '<img class="si-flag" src="https://flagcdn.com/sv.svg" alt="SV" loading="lazy">' },
        { iso2: 'NI', name: 'Nicaragua', dial: '+505', flag: '<img class="si-flag" src="https://flagcdn.com/ni.svg" alt="NI" loading="lazy">' },
        { iso2: 'CN', name: 'Chine', dial: '+86', flag: '<img class="si-flag" src="https://flagcdn.com/cn.svg" alt="CN" loading="lazy">' },
        { iso2: 'JP', name: 'Japon', dial: '+81', flag: '<img class="si-flag" src="https://flagcdn.com/jp.svg" alt="JP" loading="lazy">' },
        { iso2: 'KR', name: 'Corée du Sud', dial: '+82', flag: '<img class="si-flag" src="https://flagcdn.com/kr.svg" alt="KR" loading="lazy">' },
        { iso2: 'IN', name: 'Inde', dial: '+91', flag: '<img class="si-flag" src="https://flagcdn.com/in.svg" alt="IN" loading="lazy">' },
        { iso2: 'PK', name: 'Pakistan', dial: '+92', flag: '<img class="si-flag" src="https://flagcdn.com/pk.svg" alt="PK" loading="lazy">' },
        { iso2: 'BD', name: 'Bangladesh', dial: '+880', flag: '<img class="si-flag" src="https://flagcdn.com/bd.svg" alt="BD" loading="lazy">' },
        { iso2: 'LK', name: 'Sri Lanka', dial: '+94', flag: '<img class="si-flag" src="https://flagcdn.com/lk.svg" alt="LK" loading="lazy">' },
        { iso2: 'NP', name: 'Népal', dial: '+977', flag: '<img class="si-flag" src="https://flagcdn.com/np.svg" alt="NP" loading="lazy">' },
        { iso2: 'ID', name: 'Indonésie', dial: '+62', flag: '<img class="si-flag" src="https://flagcdn.com/id.svg" alt="ID" loading="lazy">' },
        { iso2: 'MY', name: 'Malaisie', dial: '+60', flag: '<img class="si-flag" src="https://flagcdn.com/my.svg" alt="MY" loading="lazy">' },
        { iso2: 'SG', name: 'Singapour', dial: '+65', flag: '<img class="si-flag" src="https://flagcdn.com/sg.svg" alt="SG" loading="lazy">' },
        { iso2: 'TH', name: 'Thaïlande', dial: '+66', flag: '<img class="si-flag" src="https://flagcdn.com/th.svg" alt="TH" loading="lazy">' },
        { iso2: 'VN', name: 'Vietnam', dial: '+84', flag: '<img class="si-flag" src="https://flagcdn.com/vn.svg" alt="VN" loading="lazy">' },
        { iso2: 'PH', name: 'Philippines', dial: '+63', flag: '<img class="si-flag" src="https://flagcdn.com/ph.svg" alt="PH" loading="lazy">' },
        { iso2: 'KH', name: 'Cambodge', dial: '+855', flag: '<img class="si-flag" src="https://flagcdn.com/kh.svg" alt="KH" loading="lazy">' },
        { iso2: 'LA', name: 'Laos', dial: '+856', flag: '<img class="si-flag" src="https://flagcdn.com/la.svg" alt="LA" loading="lazy">' },
        { iso2: 'MM', name: 'Myanmar', dial: '+95', flag: '<img class="si-flag" src="https://flagcdn.com/mm.svg" alt="MM" loading="lazy">' },
        { iso2: 'MN', name: 'Mongolie', dial: '+976', flag: '<img class="si-flag" src="https://flagcdn.com/mn.svg" alt="MN" loading="lazy">' },
        { iso2: 'AE', name: 'Émirats arabes unis', dial: '+971', flag: '<img class="si-flag" src="https://flagcdn.com/ae.svg" alt="AE" loading="lazy">' },
        { iso2: 'SA', name: 'Arabie saoudite', dial: '+966', flag: '<img class="si-flag" src="https://flagcdn.com/sa.svg" alt="SA" loading="lazy">' },
        { iso2: 'QA', name: 'Qatar', dial: '+974', flag: '<img class="si-flag" src="https://flagcdn.com/qa.svg" alt="QA" loading="lazy">' },
        { iso2: 'KW', name: 'Koweït', dial: '+965', flag: '<img class="si-flag" src="https://flagcdn.com/kw.svg" alt="KW" loading="lazy">' },
        { iso2: 'BH', name: 'Bahreïn', dial: '+973', flag: '<img class="si-flag" src="https://flagcdn.com/bh.svg" alt="BH" loading="lazy">' },
        { iso2: 'OM', name: 'Oman', dial: '+968', flag: '<img class="si-flag" src="https://flagcdn.com/om.svg" alt="OM" loading="lazy">' },
        { iso2: 'JO', name: 'Jordanie', dial: '+962', flag: '<img class="si-flag" src="https://flagcdn.com/jo.svg" alt="JO" loading="lazy">' },
        { iso2: 'LB', name: 'Liban', dial: '+961', flag: '<img class="si-flag" src="https://flagcdn.com/lb.svg" alt="LB" loading="lazy">' },
        { iso2: 'IQ', name: 'Irak', dial: '+964', flag: '<img class="si-flag" src="https://flagcdn.com/iq.svg" alt="IQ" loading="lazy">' },
        { iso2: 'IR', name: 'Iran', dial: '+98', flag: '<img class="si-flag" src="https://flagcdn.com/ir.svg" alt="IR" loading="lazy">' },
        { iso2: 'IL', name: 'Israël', dial: '+972', flag: '<img class="si-flag" src="https://flagcdn.com/il.svg" alt="IL" loading="lazy">' },
        { iso2: 'PS', name: 'Palestine', dial: '+970', flag: '<img class="si-flag" src="https://flagcdn.com/ps.svg" alt="PS" loading="lazy">' },
        { iso2: 'YE', name: 'Yémen', dial: '+967', flag: '<img class="si-flag" src="https://flagcdn.com/ye.svg" alt="YE" loading="lazy">' },
        { iso2: 'SY', name: 'Syrie', dial: '+963', flag: '<img class="si-flag" src="https://flagcdn.com/sy.svg" alt="SY" loading="lazy">' },
        { iso2: 'AF', name: 'Afghanistan', dial: '+93', flag: '<img class="si-flag" src="https://flagcdn.com/af.svg" alt="AF" loading="lazy">' },
        { iso2: 'KZ', name: 'Kazakhstan', dial: '+7', flag: '<img class="si-flag" src="https://flagcdn.com/kz.svg" alt="KZ" loading="lazy">' },
        { iso2: 'UZ', name: 'Ouzbékistan', dial: '+998', flag: '<img class="si-flag" src="https://flagcdn.com/uz.svg" alt="UZ" loading="lazy">' },
        { iso2: 'AZ', name: 'Azerbaïdjan', dial: '+994', flag: '<img class="si-flag" src="https://flagcdn.com/az.svg" alt="AZ" loading="lazy">' },
        { iso2: 'GE', name: 'Géorgie', dial: '+995', flag: '<img class="si-flag" src="https://flagcdn.com/ge.svg" alt="GE" loading="lazy">' },
        { iso2: 'AM', name: 'Arménie', dial: '+374', flag: '<img class="si-flag" src="https://flagcdn.com/am.svg" alt="AM" loading="lazy">' },
        { iso2: 'AU', name: 'Australie', dial: '+61', flag: '<img class="si-flag" src="https://flagcdn.com/au.svg" alt="AU" loading="lazy">' },
        { iso2: 'NZ', name: 'Nouvelle-Zélande', dial: '+64', flag: '<img class="si-flag" src="https://flagcdn.com/nz.svg" alt="NZ" loading="lazy">' },
        { iso2: 'FJ', name: 'Fidji', dial: '+679', flag: '<img class="si-flag" src="https://flagcdn.com/fj.svg" alt="FJ" loading="lazy">' },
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
            opt.textContent = c.flag + ' ' + c.dial + ' (' + c.name + ')';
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
                item.innerHTML = '<span>' + c.flag + '</span>' +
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
            display.querySelector('.scp-flag').textContent = c.flag;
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
