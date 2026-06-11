import http from 'http';

http.get('http://localhost:3000/view/vv-infra', (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log('Headers:', res.headers);
  
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('Body length:', body.length);
    if (res.statusCode >= 400) {
      console.log('Error Body:', body.slice(0, 1000));
    } else {
      console.log('Snippet of returned HTML:');
      console.log(body.slice(0, 500));
    }
  });
}).on('error', (err) => {
  console.error('Fetch failed:', err.message);
});
