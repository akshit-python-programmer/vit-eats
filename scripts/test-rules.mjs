// Security-rules test. Run the emulators first: npm run emulators  (then: npm run test:rules)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { initializeApp, deleteApp } = require('firebase/app');
const A = require('firebase/auth');
const F = require('firebase/firestore');

const P = 'demo-viteats';
let n = 0, pass = 0;
const check = async (name, fn, expectOk) => {
  n++;
  try { await fn(); console.log(expectOk ? '✅' : '❌', name, expectOk ? '' : '(should have been DENIED)'); if (expectOk) pass++; }
  catch (e) { const denied = e.code === 'permission-denied'; console.log(!expectOk && denied ? '✅' : '❌', name, expectOk || !denied ? `— ${e.message}` : '(denied)'); if (!expectOk && denied) pass++; }
};

async function client(tag) {
  const app = initializeApp({ apiKey: 'demo-key', projectId: P, appId: 'demo' }, tag);
  const auth = A.getAuth(app); A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const db = F.getFirestore(app); F.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  return { app, auth, db };
}
async function verify(auth, email) {
  const r = await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${P}/oobCodes`).then(r => r.json());
  const code = r.oobCodes.filter(c => c.email === email && c.requestType === 'VERIFY_EMAIL').pop();
  await fetch(code.oobLink);
  await A.reload(auth.currentUser); await auth.currentUser.getIdToken(true);
}
const prof = (email, role, extra = {}) => ({ name: 'Test', regNo: '', hostel: '', phone: '', diet: 'any', role, email, createdAt: F.serverTimestamp(), updatedAt: F.serverTimestamp(), ...extra });

const ts = Date.now();
// 1. VIT student, before and after verifying
const s = await client('student');
const se = `test.student${ts}@vitstudent.ac.in`;
await A.createUserWithEmailAndPassword(s.auth, se, 'secret123');
await A.sendEmailVerification(s.auth.currentUser);
const sref = F.doc(s.db, 'users', s.auth.currentUser.uid);
await check('Unverified VIT user cannot create profile', () => F.setDoc(sref, prof(se, 'student')), false);
await verify(s.auth, se);
await check('Verified VIT student can create own profile', () => F.setDoc(sref, prof(se, 'student')), true);
await check('…and read it', () => F.getDoc(sref), true);
await check('…and edit name/hostel/diet', () => F.updateDoc(sref, { name: 'New Name', hostel: 'MH Q 512', diet: 'veg', updatedAt: F.serverTimestamp() }), true);
await check('…but cannot change role to staff', () => F.updateDoc(sref, { role: 'staff' }), false);
await check('…or change email', () => F.updateDoc(sref, { email: 'x@vit.ac.in' }), false);
await check('…or add unknown fields', () => F.updateDoc(sref, { isAdmin: true }), false);
await check('…or set an invalid diet', () => F.updateDoc(sref, { diet: 'pizza' }), false);
await check('…or read another user\'s profile', () => F.getDoc(F.doc(s.db, 'users', 'someone-else')), false);
await check('…or write other collections', () => F.setDoc(F.doc(s.db, 'menus', 'x'), { a: 1 }), false);

// 2. Student trying to create a profile claiming staff role
const s2 = await client('student2');
const s2e = `role.spoof${ts}@vitstudent.ac.in`;
await A.createUserWithEmailAndPassword(s2.auth, s2e, 'secret123');
await A.sendEmailVerification(s2.auth.currentUser); await verify(s2.auth, s2e);
await check('Student cannot create profile with role "staff"', () => F.setDoc(F.doc(s2.db, 'users', s2.auth.currentUser.uid), prof(s2e, 'staff')), false);

// 3. Staff (@vit.ac.in)
const st = await client('staff');
const ste = `prof${ts}@vit.ac.in`;
await A.createUserWithEmailAndPassword(st.auth, ste, 'secret123');
await A.sendEmailVerification(st.auth.currentUser); await verify(st.auth, ste);
await check('Verified staff can create profile with role "staff"', () => F.setDoc(F.doc(st.db, 'users', st.auth.currentUser.uid), prof(ste, 'staff')), true);

// 4. Gmail user who bypasses the app and calls Firebase directly, even with a verified email
const g = await client('gmail');
const ge = `outsider${ts}@gmail.com`;
await A.createUserWithEmailAndPassword(g.auth, ge, 'secret123');
await A.sendEmailVerification(g.auth.currentUser); await verify(g.auth, ge);
await check('Verified Gmail user is denied (create)', () => F.setDoc(F.doc(g.db, 'users', g.auth.currentUser.uid), prof(ge, 'staff')), false);
await check('Verified Gmail user is denied (read)', () => F.getDoc(F.doc(g.db, 'users', g.auth.currentUser.uid)), false);

// 5. Look-alike domain
const l = await client('lookalike');
const le = `sneaky${ts}@vitstudent.ac.in.evil.com`;
await A.createUserWithEmailAndPassword(l.auth, le, 'secret123');
await A.sendEmailVerification(l.auth.currentUser); await verify(l.auth, le);
await check('Look-alike domain (…vitstudent.ac.in.evil.com) is denied', () => F.setDoc(F.doc(l.db, 'users', l.auth.currentUser.uid), prof(le, 'student')), false);

// 6. Owner can delete
await check('Student can delete own profile', () => F.deleteDoc(sref), true);

console.log(`\n${pass}/${n} checks passed`);
for (const c of [s, s2, st, g, l]) await deleteApp(c.app);
process.exit(pass === n ? 0 : 1);
