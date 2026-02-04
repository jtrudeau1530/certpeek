const tls = require('tls');

/**
 * Probe a domain's TLS certificate and return its details.
 * @param {string} host - Domain name (e.g., "example.com")
 * @param {number} [port=443] - Port to connect to
 * @param {number} [timeout=10000] - Connection timeout in ms
 * @returns {Promise<Object>} Certificate info
 */
function probe(host, port = 443, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({
      host,
      port,
      servername: host,
      rejectUnauthorized: false, // inspect even expired certs
      timeout,
    }, () => {
      const cert = socket.getPeerCertificate(true);

      if (!cert || !cert.subject) {
        socket.destroy();
        return reject(new Error('No certificate returned'));
      }

      const result = {
        subject: formatDN(cert.subject),
        issuer: formatDN(cert.issuer),
        validFrom: new Date(cert.valid_from).toISOString(),
        validTo: new Date(cert.valid_to).toISOString(),
        daysRemaining: Math.floor((new Date(cert.valid_to) - Date.now()) / 86400000),
        isValid: socket.authorized,
        error: socket.authorizationError || null,
        sans: cert.subjectaltname
          ? cert.subjectaltname.split(',').map(s => s.trim().replace('DNS:', ''))
          : [],
        serialNumber: cert.serialNumber,
        fingerprint: cert.fingerprint256 || cert.fingerprint,
        protocol: socket.getProtocol(),
      };

      socket.destroy();
      resolve(result);
    });

    socket.on('timeout', () => {
      socket.destroy();
      reject(new Error('Connection timed out'));
    });

    socket.on('error', (err) => {
      socket.destroy();
      reject(new Error(err.message));
    });
  });
}

function formatDN(obj) {
  if (!obj) return '';
  return Object.entries(obj).map(([k, v]) => `${k}=${v}`).join(', ');
}

module.exports = { probe };
