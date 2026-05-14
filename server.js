"use strict";

const express = require("express");
const favicon = require("serve-favicon");
const bodyParser = require("body-parser");
const session = require("express-session");
const consolidate = require("consolidate");
const path = require("path");
const helmet = require("helmet");

// --- WEEK 3 START: FIXED WINSTON IMPORT ---
const winston = require("winston");

// Use a conditional check to support both winston 2.x and 3.x
const logger = (winston.createLogger) 
    ? winston.createLogger({
        transports: [
            new winston.transports.Console(),
            new winston.transports.File({ filename: "security.log" })
        ]
    })
    : new winston.Logger({
        transports: [
            new winston.transports.Console(),
            new winston.transports.File({ filename: "security.log" })
        ]
    });
// --- WEEK 3 END ---

const { MongoClient } = require("mongodb");
const routes = require("./app/routes");
const {
    port,
    db: dbUrl,
    cookieSecret
} = require("./config/config");

const app = express();

// 1. SECURITY: Initialize Helmet (Requirement from 38506.jpg)
app.use(helmet()); 

app.set("views", path.join(__dirname, "app/views"));
app.engine("html", consolidate.swig);
app.set("view engine", "html");

app.use(express.static(path.join(__dirname, "app/assets")));
app.use(favicon(path.join(__dirname, "app/assets/favicon.ico")));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
    secret: cookieSecret,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        secure: false 
    }
}));

// 2. DATABASE CONNECTION & SERVER START
MongoClient.connect(dbUrl, { useUnifiedTopology: true }, (err, client) => {
    if (err) {
        logger.error("Database connection failed: " + err);
        process.exit(1);
    }

    console.log("Connected successfully to MongoDB");
    const db = client.db();

    // 3. REGISTER ROUTES
    routes(app, db);

    app.listen(port, () => {
        // Log startup (Requirement from 38506.jpg)
        logger.info("Application started");
        console.log(`Server started on port ${port}`);
    });
});