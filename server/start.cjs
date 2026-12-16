// CommonJS entry for hosts that load the app with require() — for example Hostinger's managed
// Node.js hosting (LiteSpeed lsnode). It hands over to the ES-module entry with import().
import('./start.js').catch((err) => {
  console.error(err);
  process.exit(1);
});
