/* Accounts. Empty means no login button, and everything stays in the visitor's browser.
   Both values are meant to be public; the rules in supabase/schema.sql keep people's things apart.
   Never put a secret or service_role key here. */
const CLOUD = {
  url: 'https://jyqrfmfydxkyiyihezbb.supabase.co', // https://your-project.supabase.co
  key: 'sb_publishable_dZNpZ4t2WMj5brq9EVHAzw_oAeO3A-n', // the publishable (or legacy anon) key
  mail: false, // true once the project can send mail, turns on "forgot it?"
  place: 'a database in Frankfurt',
};
