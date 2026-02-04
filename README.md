# certpeek

Check SSL certificate expiry from the command line. Zero dependencies.

## Install

```bash
npm install -g certpeek
```

## Usage

```bash
# Check a domain
certpeek github.com

# Custom port
certpeek example.com 8443

# JSON output
certpeek github.com --json
```

## Output

```
github.com:443

  Subject:    CN=github.com
  Issuer:     CN=DigiCert Global G2 TLS RSA SHA256 2020 CA1, O=DigiCert Inc, C=US
  Valid from: 2024-03-07T00:00:00.000Z
  Expires:    2025-03-07T23:59:59.000Z
  Days left:  142
  Status:     Valid
  SANs:       github.com, www.github.com
```

## As a library

```javascript
const { probe } = require('certpeek');

const cert = await probe('github.com');
console.log(cert.daysRemaining);
```

## API

### probe(host, port?, timeout?)

Returns a promise with:

| Field | Type | Description |
|-------|------|-------------|
| subject | string | Certificate subject |
| issuer | string | Certificate issuer |
| validFrom | string | Start date (ISO) |
| validTo | string | Expiry date (ISO) |
| daysRemaining | number | Days until expiry |
| isValid | boolean | Whether cert is valid |
| error | string | Validation error if any |
| sans | string[] | Subject Alternative Names |
| serialNumber | string | Cert serial number |
| fingerprint | string | SHA256 fingerprint |
| protocol | string | TLS protocol version |

## License

MIT
