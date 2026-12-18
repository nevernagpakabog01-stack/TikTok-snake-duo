const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { WebcastPushConnection } = require('tiktok-live-connector');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

let tiktokConnection = null;

io.on('connection', (socket) => {
  socket.on('connectTikTok', (username) => {
    if (tiktokConnection) {
      tiktokConnection.disconnect();
    }
    const cleanUser = username.replace('@', '').trim();
    tiktokConnection = new WebcastPushConnection(cleanUser);

    tiktokConnection.connect()
      .then(() => socket.emit('status', `Connected to @${cleanUser}!`))
      .catch((err) => socket.emit('status', `Error: Siguraduhing naka-LIVE ka na.`));

    // Kapag may nag-comment ng "boy" o "girl"
    tiktokConnection.on('chat', (data) => {
      const msg = data.comment.toLowerCase();
      if (msg.includes('boy')) io.emit('addFood', { team: 'boy', count: 1 });
      if (msg.includes('girl')) io.emit('addFood', { team: 'girl', count: 1 });
    });

    // Kapag may nag-send ng Gift (kahit anong gift = +2 food)
    tiktokConnection.on('gift', (data) => {
      if (data.giftType === 1 && !data.repeatEnd) return;
      const diamonds = (data.diamondCount || 1) * (data.repeatCount || 1);
      // Hatiin o i-assign base sa gift name/comment, default alternating o boy/girl
      const team = Math.random() > 0.5 ? 'boy' : 'girl';
      io.emit('addFood', { team: team, count: diamonds * 2 });
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Running on port ${PORT}`));
