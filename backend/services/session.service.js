// =========================================================
// Sessions persistantes, une par appareil
// ---------------------------------------------------------
// Avant : un seul jeton de rafraîchissement par compte (user.refreshToken).
// Se connecter sur le téléphone remplaçait celui de l'ordinateur, qui était
// déconnecté au rafraîchissement suivant ; deux onglets qui rafraîchissaient
// en même temps se déconnectaient l'un l'autre.
// Maintenant (même principe que MyBrandE) :
//  - une entrée par appareil, empreinte SHA-256 seulement ;
//  - rotation à chaque rafraîchissement, l'ancien jeton reste accepté
//    2 minutes (onglets ou requêtes simultanés) ;
//  - la déconnexion ne ferme que l'appareil concerné ;
//  - 10 appareils au plus, les plus anciens sont fermés.
// =========================================================
const crypto = require('crypto');
const User = require('../models/User');
const { generateToken, generateRefreshToken, verifyRefreshToken } = require('../config/jwt');

const MAX_SESSIONS = 10;
const GRACE_MS = 2 * 60 * 1000;
const SESSION_DAYS = 365;

const hash = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

function deviceLabel(req) {
  const ua = String((req && req.headers && req.headers['user-agent']) || '').slice(0, 160);
  return ua || 'appareil inconnu';
}

// Ouvre une session pour cet appareil. `user` doit avoir été chargé avec
// .select('+refreshSessions') si l'on veut conserver les autres appareils ;
// sinon elles sont rechargées ici.
async function openSession(user, req) {
  const refreshToken = generateRefreshToken(user._id);
  const now = new Date();
  const entry = {
    tokenHash: hash(refreshToken),
    device: deviceLabel(req),
    createdAt: now,
    lastUsedAt: now,
    expiresAt: new Date(now.getTime() + SESSION_DAYS * 86400000),
  };
  const current = await User.findById(user._id).select('+refreshSessions').lean();
  const sessions = ((current && current.refreshSessions) || [])
    .filter(s => !s.expiresAt || new Date(s.expiresAt) > now)
    .sort((a, b) => new Date(b.lastUsedAt) - new Date(a.lastUsedAt))
    .slice(0, MAX_SESSIONS - 1);
  sessions.unshift(entry);
  await User.updateOne({ _id: user._id }, { $set: { refreshSessions: sessions }, $unset: { refreshToken: 1 } });
  user.refreshToken = undefined;
  return { token: generateToken(user._id, user.role), refreshToken };
}

// Échange un jeton de rafraîchissement contre une nouvelle paire.
// Renvoie null si le jeton est inconnu, expiré ou révoqué.
async function rotateSession(refreshToken, req) {
  const decoded = verifyRefreshToken(refreshToken);
  if (!decoded || !decoded.id) return null;
  const user = await User.findById(decoded.id).select('+refreshSessions');
  if (!user || ['suspended', 'banned'].includes(user.status)) return null;
  if (['pending_deletion', 'hidden', 'closed'].includes(user.accountStatus)) return null;

  const h = hash(refreshToken);
  const now = Date.now();
  let session = (user.refreshSessions || []).find(s => s.tokenHash === h);

  // Jeton tout juste remplacé par un autre onglet : on renvoie un accès
  // neuf sans re-tourner, pour ne pas casser l'onglet qui a gagné la course.
  const graceSession = !session && (user.refreshSessions || []).find(s =>
    s.previousHash === h && s.rotatedAt && now - new Date(s.rotatedAt).getTime() < GRACE_MS);
  if (graceSession) {
    return { user, token: generateToken(user._id, user.role), refreshToken: null };
  }

  // Ancien format (un seul jeton en clair sur le compte) : migré à la volée
  if (!session && user.refreshToken && user.refreshToken === refreshToken) {
    const { token, refreshToken: fresh } = await openSession(user, req);
    return { user, token, refreshToken: fresh };
  }
  if (!session) return null;
  if (session.expiresAt && new Date(session.expiresAt).getTime() < now) return null;

  const fresh = generateRefreshToken(user._id);
  session.previousHash = session.tokenHash;
  session.rotatedAt = new Date(now);
  session.tokenHash = hash(fresh);
  session.lastUsedAt = new Date(now);
  session.expiresAt = new Date(now + SESSION_DAYS * 86400000);
  await user.save();
  return { user, token: generateToken(user._id, user.role), refreshToken: fresh };
}

// Ferme la session de cet appareil seulement (ou toutes si allDevices).
async function closeSession(userId, refreshToken, allDevices = false) {
  if (allDevices || !refreshToken) {
    // Sans jeton fourni (ancien client), on ne sait pas quel appareil fermer :
    // on ne touche à rien plutôt que de déconnecter tous les autres.
    if (allDevices) await User.updateOne({ _id: userId }, { $set: { refreshSessions: [] }, $unset: { refreshToken: 1 } });
    return;
  }
  const h = hash(refreshToken);
  await User.updateOne({ _id: userId }, { $pull: { refreshSessions: { $or: [{ tokenHash: h }, { previousHash: h }] } } });
}

module.exports = { openSession, rotateSession, closeSession, hash, MAX_SESSIONS, GRACE_MS };
