// The Firebase project that holds accounts. None of this is secret: firestore.rules is what protects people's data.
// Until contact is filled in, the app has no sign-up and never goes online.
// { apiKey, projectId, contact: 'email shown in the privacy notice', place: 'where the database is, e.g. London' }
export const FIREBASE = { apiKey: 'AIzaSyDKBWiBp3dVWAqDkaX_3rTvLf2aJlrxj_g', projectId: 'exp-training-master', contact: 'hello@plusexp.com', place: 'Melbourne, Australia' };
// SHA-256 of the owner's sign-in email, lower case. Only that account sees Share +EXP and Test the animations.
// This hides buttons, it doesn't protect anything: no one's data depends on it.
export const OWNER = '0bf0977e54dba6a99e06f572790f8c6ba5d5cf33e0af47dcd05ca1c1b76a62fe';
// The same for accounts that can also test the bonus games. They don't see Share +EXP or the other tests.
export const TESTERS = ['49fd3af65e0489a2550da23b120acae93846bbc77cf9a4000496ab430f280888'];
// While INVITE is true, new people can only get in if you add their email in Firebase: Authentication, Users, Add user.
// The lock itself is in Firebase: Authentication, Settings, User actions, with "Enable create (sign-up)" unticked. This only sets the wording.
export const INVITE = true;
// Where the reminder sender runs (see reminders/README.md), e.g. 'https://NAME.workers.dev'. It must also be in connect-src in index.html.
// While this is empty the app has no reminders.
export const REMINDERS = 'https://plus-exp-reminders.plusexp.workers.dev';
// The app's own web address, with a slash at the end, e.g. 'https://example.com/'.
export const HOME = 'https://app.plusexp.com/';
// Once MOVED is true, copies opened anywhere else say that the app has moved and send new people to HOME.
// While it is false they carry on as normal, and only someone who opens them with ?move on the end sees the guide.
export const MOVED = true;
