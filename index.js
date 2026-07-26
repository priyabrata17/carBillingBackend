//Importing required Files
require("dotenv").config();
const express = require("express");
const dbCon = require("./app/config/dbConnection");
const path = require("path");
const cookieParser = require("cookie-parser");
const cors = require("cors");

//Executing required functions
const app = express();
dbCon();

//Set view engine to EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

//Parse Form & JSON data
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

//Serve Static Files
app.use(express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "public")));

//Testing
app.get("/", (req, res) => {
  res.send("API is running...");
});

//using routes
const userRouter = require("./app/router/userRouter");
app.use("/api", userRouter);
const inventoryRouter = require("./app/router/inventoryRouter");
app.use("/api", inventoryRouter);
const invoiceRouter = require("./app/router/invoiceRouter");
app.use("/api", invoiceRouter);

// Debug error logger
app.use((err, req, res, next) => {
  console.error("🔥🔥🔥 FULL ERROR 🔥🔥🔥:");
  console.error(err);
  console.error(err?.stack);
  next(err);
});

//final handle error
const handleErrors = require("./app/middleware/handleErrors");
app.use(handleErrors);

//Creating Server
const port = process.env.PORT || 8080;

app.listen(port,"0.0.0.0", () => {
  console.log(`Server started at ${port}`);
});
