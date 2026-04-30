// vulnerable-api.js
// WARNING: This file is intentionally vulnerable to trigger OWASP Top 10 Scanners

const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const child_process = require('child_process');
const yaml = require('js-yaml');
const app = express();

// 1. Broken Access Control / Insecure Direct Object Reference (IDOR)
app.get('/api/users/:id', (req, res) => {
    // Missing authorization checks
    const user = db.findById(req.params.id); 
    res.json(user);
});

// 2. Cryptographic Failures (Hardcoded Passwords & Weak Hashing)
const password = "admin_password_123";
const aws_access_key = "AKIA1234567890ABCDEF"; 

function hashPassword(pass) {
    // Using weak MD5 algorithm
    return crypto.createHash('md5').update(pass).digest('hex');
}

// 3. Injection (SQL, Command, Eval)
app.post('/api/login', (req, res) => {
    // SQL Injection via string concatenation
    db.query("SELECT * FROM users WHERE username = '" + req.body.username + "'");
});

app.get('/api/ping', (req, res) => {
    // Command Injection
    child_process.exec('ping -c 1 ' + req.query.ip);
});

app.get('/api/calc', (req, res) => {
    // Eval Injection
    const result = eval(req.query.input);
    res.send(result);
});

// 4. Insecure Design / Security Misconfiguration
// Allowing CORS from all origins
app.use(cors({ origin: '*' })); 

app.get('/api/error', (req, res) => {
    try {
        throw new Error("Database connection failed!");
    } catch (err) {
        // Exposing detailed stack trace to users
        res.send(err.stack);
    }
});

// 7. Identification and Authentication Failures
app.post('/api/auth', (req, res) => {
    // Weak JWT secret key
    const token = jwt.sign({ user: 'admin' }, 'secret123');
    res.json({ token });
});

// 8. Software and Data Integrity Failures (Insecure Deserialization)
app.post('/api/upload', (req, res) => {
    // Insecure YAML loading
    const data = yaml.load(req.body.data);
    res.json(data);
});

// XSS (Cross-Site Scripting)
app.get('/api/greet', (req, res) => {
    // Reflected XSS
    res.send('<h1>Hello ' + req.query.name + '</h1>');
});

// Unsafe DOM manipulations (Client-Side XSS)
function updateUI() {
    document.getElementById('content').innerHTML = req.body.htmlContent;
    document.write(req.query.script);
}

app.listen(3000);
