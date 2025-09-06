const express = require('express');
const path = require('path');
const EventEmitter = require('events');

const port = process.env.PORT || 3000;
const app = express();
const chatEmitter = new EventEmitter();

app.use(express.json());
app.use(express.static(__dirname + '/public'));

// serve chat UI at "/"
function chatApp(req, res) {
  res.sendFile(path.join(__dirname, 'chat.html'));
}

function respondJson(req, res) {
  res.json({ text: 'hi', numbers: [1, 2, 3] });
}

function respondEcho(req, res) {
  const { input = '' } = req.query;
  res.json({
    normal: input,
    shouty: input.toUpperCase(),
    charCount: input.length,
    backwards: input.split('').reverse().join('')
  });
}

app.get('/', chatApp);
app.get('/json', respondJson);
app.get('/echo', respondEcho);

// chat endpoints
app.get('/chat', (req, res) => {
  const { message = '' } = req.query;
  if (message) chatEmitter.emit('message', message);
  res.end();
});

app.get('/sse', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache'
  });
  const onMessage = (message) => res.write(`data: ${message}\n\n`);
  chatEmitter.on('message', onMessage);
  req.on('close', () => chatEmitter.off('message', onMessage));
});

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});