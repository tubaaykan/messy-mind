/* Accounts. Empty means no login button, and everything stays in the visitor's browser.
   Both values are meant to be public; the rules in supabase/schema.sql keep people's things apart.
   Never put a secret or service_role key here. */
const CLOUD = {
  url: '', // https://your-project.supabase.co
  key: '', // the publishable (or legacy anon) key
  mail: false, // true once the project can send mail, turns on "forgot it?"
  place: 'a database in the EU',
};
