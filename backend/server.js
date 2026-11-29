import express from "express";
const app = express();
const PORT = 8000;
const students = [
    { id: 1, name: "Samir", course: "BSC" },
    { id: 2, name: "Nosin", course: "BSC" },
    { id: 3, name: "Chotu", course: "BSC" },
    { id: 4, name: "Sulav", course: "BSC" },

]

app.get("/api/students", (req, res) => {
    res.json(students)
});
app.get("/api/students/:id", (req, res) => {
    const id = Number(req.params.id);
    const student = students.find((s) => s.id === id);
    if (!student) {
        return res.status(404).json({ message: "Student has no record" })
    }res.json(student);
});
app.get("/", (req, res) => {
    res.send("Backend says hello to you!");
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "The server is healthy"

    });
});

app.get("/api/about", (req, res) => {
    res.json({
        project: "class",
        version: "v1.2.1"
    });
});

app.listen((PORT), () => {
    console.log(`Server is running on ${PORT}`);
});