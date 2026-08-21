const app = require('./src/index');
const connectDB = require('./src/services/connectDB')
const {PORT, MONGO_URI} = require('./src/services/config');

// Database connection
connectDB(MONGO_URI)
.then(()=>console.log('Database connection successfull'))
.catch((error)=>console.log(`Database connection error: ${error}`));


// server connection
app.listen(PORT, ()=>console.log(`served at http://localhost:${PORT}/`));