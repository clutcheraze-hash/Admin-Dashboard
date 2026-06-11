import net from 'net';

const client = new net.Socket();
client.setTimeout(2000);

client.on('connect', () => {
  console.log('Port 3000 is ACTIVE and listening!');
  client.destroy();
});

client.on('timeout', () => {
  console.log('Port 3000 connection timeout.');
  client.destroy();
});

client.on('error', (err) => {
  console.log('Port 3000 is NOT active (Connection failed):', err.message);
});

client.connect(3000, '127.0.0.1');
