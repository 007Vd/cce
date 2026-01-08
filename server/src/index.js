const express= require("express");
const cors= require("cors");
const http= require("http");
const app= express();
const server= http.createServer(app);

app.use(cors());
app.use(express.json());
app.get("/",(req,res) =>{
    res.send("Backend running");
});
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Backend is healthy" });
});
const PORT = process.env.PORT || 3001;

server.listen(PORT,()=>{
    console.log(`Server listening port ${PORT}`);
});