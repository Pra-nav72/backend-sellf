const express = require("express");
const cors = require('cors');

const app = express();

// this is used to resolve cors error in backend
app.use(cors());

app.get("/", (req, res)=>{
    res.send("server is ready");
})

app.get("/api/jokes", (req, res)=>{
    const jokes = [
        {
            id: 1,
            title: "a joke",
            data: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Adipisci"
        },
        {
            id: 2,
            title: "second joke",
            data: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Adipisci"
        },
        {
            id: 3,
            title: "third joke",
            data: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Adipisci"
        },
        {
            id: 4,
            title: "fourth joke",
            data: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Adipisci"
        },
    ]

    res.send(jokes);
})

app.listen(8000, ()=>{
    console.log(`server started http://localhost:8000/`);
})