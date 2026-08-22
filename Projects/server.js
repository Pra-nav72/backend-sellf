const app = require('./src/index');
const connectDB = require('./src/services/connectDB');
const { PORT, MONGO_URI } = require('./src/services/config');

const http = require('http');
const { Server } = require('socket.io');


// Create HTTP server
const httpServer = http.createServer(app);


// Create Socket.IO
const io = new Server(httpServer, {
    cors: {
        origin: '*'
    }
});


// Create /chat namespace
const chat = io.of('/chat');


let users = {
    user1: null,
    user2: null
};


chat.on('connection', (socket) => {

    console.log('Socket connected:', socket.id);


    let userNumber;


    // Assign User 1
    if (!users.user1) {

        users.user1 = socket.id;
        userNumber = 1;

    }

    // Assign User 2
    else if (!users.user2) {

        users.user2 = socket.id;
        userNumber = 2;

    }

    // Already 2 users
    else {

        socket.emit('chat-error', {
            message: 'Only 2 users are allowed.'
        });

        socket.disconnect();

        return;
    }


    console.log(
        `User ${userNumber} connected`
    );


    // Tell browser which user it is
    socket.emit('user-assigned', {
        user: userNumber
    });


    // Receive message
    socket.on('message:send', (data) => {

        console.log(
            `User ${userNumber} sent:`,
            data
        );


        if (!data || !data.message) {
            return;
        }


        const message = data.message.trim();


        if (!message) {
            return;
        }


        // Send to both users
        chat.emit('message:receive', {
            user: userNumber,
            message: message
        });

    });


    // Disconnect
    socket.on('disconnect', () => {

        console.log(
            `User ${userNumber} disconnected`
        );


        if (userNumber === 1) {
            users.user1 = null;
        }

        if (userNumber === 2) {
            users.user2 = null;
        }

    });

});


// Database
connectDB(MONGO_URI)
    .then(() => {
        console.log('Database connection successful');
    })
    .catch((error) => {
        console.log(
            `Database connection error: ${error}`
        );
    });


// Start server
httpServer.listen(PORT, () => {

    console.log(
        `Server running at http://localhost:${PORT}`
    );

});