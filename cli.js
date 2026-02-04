#!/usr/bin/env node

const { probe } = require('./index');

const args = process.argv.slice(2);
const domain = args[0];

if (!domain) {
  console.log('Usage: certpeek <domain> [port]');
  console.log('Example: certpeek github.com');
  process.exit(1);
}

const port = parseInt(args[1]) || 443;

probe(domain, port)
  .then(cert => {
    if (args.includes('--json')) {
      console.log(JSON.stringify(cert, null, 2));
    } else {
      console.log(`\n${domain}:${port}\n`);
      console.log(`  Subject:    ${cert.subject}`);
      console.log(`  Issuer:     ${cert.issuer}`);
      console.log(`  Valid from: ${cert.validFrom}`);
      console.log(`  Expires:    ${cert.validTo}`);
      console.log(`  Days left:  ${cert.daysRemaining}`);
      console.log(`  Status:     ${cert.isValid ? 'Valid' : cert.error}`);
      if (cert.sans.length > 0) {
        console.log(`  SANs:       ${cert.sans.slice(0, 5).join(', ')}${cert.sans.length > 5 ? '...' : ''}`);
      }
      console.log();
    }
  })
  .catch(err => {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  });
