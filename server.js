const express = require("express");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");
const path = require("node:path");
const fs = require("node:fs");

const app = express();
app.disable("x-powered-by");

const DEBUG = true;

const PORT = 4000;

const filesRoot = process.pkg ? path.dirname(process.execPath) : __dirname;

const INDEX_FILE_PATH = path.join(__dirname, "public", "pages", "index.html");
const MARKED_PATH = path.join(__dirname, "public", "marked", "marked.js");
const marked = require(MARKED_PATH);
const FILE_SIZE_LIMIT = 1000000000;
const upload = multer({ dest: "public/uploads/temp/", limits: { fileSize: FILE_SIZE_LIMIT } }); // NOSONAR

let corePage;
let listPage;
let listPagePost;
let postPage;
let editPage;
let searchPage;
let adminPage;
let notFoundPage;

let db;
let indexFile;

let passwordHash = "";
let sessionTokens = [];
let faithfulMarkdown = false;

app.use(express.json());

// Functions

/**
 * Loads Verbena's SQLite database from a file.
 * @param {String} fileName The filename to load the database from.
 */
async function loadDatabase(fileName) {
    db = new sqlite3.Database(fileName);

    const postsTableCommand = `
    CREATE TABLE IF NOT EXISTS posts (
    id TEXT NOT NULL PRIMARY KEY UNIQUE,
    type INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    created_at INTEGER NOT NULL,
    modified_at INTEGER NOT NULL,
    likes INTEGER NOT NULL
    )
    `

    const infoTableCommand = `
    CREATE TABLE IF NOT EXISTS info (
    id TEXT NOT NULL PRIMARY KEY UNIQUE,
    value TEXT NOT NULL
    )
    `

    await dbRun(postsTableCommand);
    await dbRun(infoTableCommand);

    console.log("Databases were successfully loaded.");
}

/**
 * Runs Verbena's first-time setup.
 */
async function runInitialSetup() {

    let initialPassword = generateHex(10);

    await dbRun(`INSERT OR IGNORE INTO info (id, value) VALUES 
        ('title', 'My Blog'),
        ('subtitle', 'Welcome to your new blog!'),
        ('logo', '/assets/verbena.jpg'),
        ('background-color', '#ffffff'),
        ('header-color', '#ffffff'),
        ('sidebar-color', '#ffffff'),
        ('border-color', '#000000'),
        ('container-color', '#ffffff'),
        ('button-hover-color', '#c2c2c2'),
        ('button-click-color', '#999999'),
        ('corner-rounding', '10px'),
        ('sidebar-width', '15vw'),
        ('content-width', '85vw'),
        ('primary-font', 'sans-serif'),
        ('primary-font-weight', '0'),
        ('primary-font-size', '35px'),
        ('primary-font-color', '#000000'),
        ('secondary-font', 'sans-serif'),
        ('secondary-font-weight', '0'),
        ('secondary-font-size', '20px'),
        ('secondary-font-color', '#000000'),
        ('tertiary-font', 'sans-serif'),
        ('tertiary-font-weight', '0'),
        ('tertiary-font-size', '14px'),
        ('tertiary-font-color', '#000000'),
        ('code-font', 'monospace'),
        ('code-font-weight', '0'),
        ('code-font-size', '18px'),
        ('code-font-color', '#000000'),
        ('icon', '/assets/glass.ico'),
        ('password-hash', '${bcrypt.hashSync(initialPassword, bcrypt.genSaltSync(10))}')
        `);

    await dbRun(`INSERT INTO posts (id, type, title, content, created_at, modified_at, likes) VALUES 
        (?, ?, ?, ?, ?, ?, ?), 
        (?, ?, ?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?, ?, ?)
        `, [
        "sidebar", 4, "Sidebar", "<a href='/edit'>Click here to go to the Edit page</a>", Date.now(), Date.now(), 0,
        "404", 4, "404", "# Page Not Found\n---\n[Home](/)", Date.now(), Date.now(), 0,
        "welcome", 1, "Welcome to Verbena!", "This is your brand-new, shiny blog. If you want to learn how to use Verbena, check out [the documentation](https://example.com).", Date.now(), Date.now(), 0
    ]);

    await dbRun("INSERT INTO INFO (id, value) VALUES ('setup', '1')");

    console.log("Finished running initial setup.");
    // TODO: Move this part to onboarding
    console.log("An admin password has been generated: " + initialPassword + "\nSave this password as it will not be shown again.");
}

/**
 * Runs Verbena's onboarding.
 * TODO: Finish this function after refactoring the code...
 */
async function runOnboarding() {

    app.get("/", (req, res) => {
        console.log("Client requested onboarding.");
    });

    app.use(express.static(path.join(__dirname, "public"), {
        index: false
    }));

    console.log("\n\n\n\n\n\n\n\n\n\n--------------------\nWelcome to Verbena!\nTo set up your blog, visit http://localhost:" + PORT + "\n--------------------");
}

/**
 * Gets the current post count.
 * @returns {Promise<number>} 
 */
async function getPostCount() {
    let countObj = await dbGet("SELECT COUNT() FROM posts");
    let parsedCount = Number.parseInt(countObj["COUNT()"]);
    return parsedCount;
}

/**
 * Generates a hexadecimal string of a certain length.
 * @param {number} length 
 * @returns {string}
 */
function generateHex(length) {

    let hex = "";
    let letters = ["a", "b", "c", "d", "e", "f"];

    for (let i = 0; i < length; i++) {

        let array = new Uint32Array(length);
        crypto.getRandomValues(array);

        let char = Math.floor(array[i] % 16);
        if (char > 9) {
            char = letters[char - 10];
        }
        hex += char;
    }

    return hex;
}

/**
 * Performs a db.run operation on the database.
 * @param {string} command 
 * @param {Array} args 
 * @returns {Promise<boolean>} true if the operation is successful.
 */
async function dbRun(command, args) {
    return new Promise((resolve, reject) => {
        db.run(command, args, (err) => {
            if (err) {
                reject(err);
            }

            resolve(true);
        });
    });
}

/**
 * Performs a db.get operation on the database.
 * @param {string} command 
 * @param {Array} args 
 * @returns {Promise} The result of the operation if the operation is successful.
 */
async function dbGet(command, args) {
    return new Promise((resolve, reject) => {
        db.get(command, args, (err, result) => {
            if (err) {
                reject(err);
            }

            resolve(result);
        });
    });
}

/**
 * Performs a db.all operation on the database.
 * @param {string} command 
 * @param {Array} args 
 * @returns {Promise} The result of the operation if the operation is successful.
 */
async function dbAll(command, args) {
    return new Promise((resolve, reject) => {
        db.all(command, args, (err, result) => {
            if (err) {
                reject(err);
            }

            resolve(result);
        });
    });
}

/**
 * Generates a unique post ID that is not in use by any other post.
 * @returns {Promise<string>}
 */
async function generatePostId() {

    let id;
    let tries = 0;

    while (tries < 1000) {

        id = generateHex(6);

        let postsJSON = await dbGet("SELECT id FROM posts WHERE id = ?", [id]); // NOSONAR
        if (!postsJSON) {
            break;
        }

        tries++;
    }

    if (tries == 100) {
        throw new Error("Failed to generate a valid Post ID.");
    }

    return id;
}

/**
 * Adds a new post to the databse.
 * @param {number} type
 * @param {string} title
 * @param {string} content
 * @returns {Promise<JSON>} The created post.
 */
async function createPost(type, title, content) {

    let time = Date.now();
    let id = await generatePostId();

    let postJSON = await dbGet("INSERT INTO posts (id, type, title, content, created_at, modified_at, likes) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *", [id, type, title, content, time, time, 0]);

    console.log("Created a new post with ID " + postJSON.id);

    return postJSON;
}

/**
 * Edits a post in the database.
 * @param {number} id
 * @param {number} type
 * @param {string} title
 * @param {string} content
 * @returns {Promise<JSON>} The modified post.
 */
async function modifyPost(id, type, title, content) {
    let time = Date.now();
    let postJSON;

    postJSON = await dbGet("UPDATE posts SET type = ?, title = ?, content = ?, modified_at = ? WHERE id = ? RETURNING *", [type, title, content, time, id]);

    console.log("Modified post with ID " + postJSON.id);
    return postJSON;
}

/**
 * Deletes a post from the database.
 * @param {string} id
 * @returns {Promise<JSON>} The deleted post.
 */
async function deletePost(id) {

    // Delete the post
    let postJSON = await dbGet("DELETE FROM posts WHERE id = ? RETURNING *", [id]);

    console.log("Deleted post with ID " + postJSON.id);
    return postJSON;
}

/**
 * Calculates the SHA256 hash of an input.
 * @param {*} input 
 * @returns {Promise<string>} The SHA256 hash as a string.
 */
async function sha256(input) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);

    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");

    return hashHex;
}

/**
 * Injects new style variables into the indexFile.
 */
async function injectIndexStyles() {
    let infoTable = await dbAll("SELECT * from info ORDER BY rowid ASC");

    // TODO: Replace the links here with links sourced from the DB
    indexFile = fs.readFileSync(INDEX_FILE_PATH, "utf-8").replace("<!-- Style Variables -->", `
        <link rel="icon" type="image/x-icon" href="${infoTable.find(item => item.id == "icon").value}">
        <link href="https://fonts.cdnfonts.com/css/br-segma" rel="stylesheet">
        <link href="https://fonts.cdnfonts.com/css/manjari-2" rel="stylesheet">
        <link href="https://fonts.cdnfonts.com/css/red-hat-mono" rel="stylesheet">
        <style>
            :root {
                --background-color: ${infoTable[3].value};
                --header-color: ${infoTable[4].value};
                --sidebar-color: ${infoTable[5].value};
                --border-color: ${infoTable[6].value};
                --container-color: ${infoTable[7].value};
                --button-hover-color: ${infoTable[8].value};
                --button-click-color: ${infoTable[9].value};
                --corner-rounding: ${infoTable[10].value};
                --sidebar-width: ${infoTable[11].value};
                --content-width: ${infoTable[12].value};
                --primary-font: ${infoTable[13].value};
                --primary-font-weight: ${infoTable[14].value};
                --primary-font-size: ${infoTable[15].value};
                --primary-font-color: ${infoTable[16].value};
                --secondary-font: ${infoTable[17].value};
                --secondary-font-weight: ${infoTable[18].value};
                --secondary-font-size: ${infoTable[19].value};
                --secondary-font-color: ${infoTable[20].value};
                --tertiary-font: ${infoTable[21].value};
                --tertiary-font-weight: ${infoTable[22].value};
                --tertiary-font-size: ${infoTable[23].value};
                --tertiary-font-color: ${infoTable[24].value};
                --code-font: ${infoTable[25].value};
                --code-font-weight: ${infoTable[26].value};
                --code-font-size: ${infoTable[27].value};
                --code-font-color: ${infoTable[28].value};
            }
        </style>
    `);
}

/**
 * Checks if a session token is present in the tokens array.
 * @param {string} token 
 * @returns {JSON} The token's object in the tokens array.
 */
async function validateToken(token) {
    let tokenHash = await sha256(token);
    return sessionTokens.find(item => item.hash == tokenHash);
}

/**
 * Gets an info variable from the database.
 * @param {string} id 
 * @returns {Promise<string>}
 */
async function getInfo(id) {
    return (await dbGet("SELECT value FROM info WHERE LOWER(id) = LOWER(?)", [id])).value;
}

/**
 * Gets a post from the database.
 * @param {string} id 
 * @returns {Promise<JSON>}
 */
async function getPost(id) {
    return await dbGet("SELECT * FROM posts WHERE id = ?", [id]);
}

/**
 * Parses a markdown string using the Marked library.
 * @param {string} markdown
 * @returns {string} The parsed string as HTML.
 */
function parseMarkdown(markdown) {
    if (faithfulMarkdown) {
        return marked.parse(markdown);
    } else {
        // Faithful markdown follows the markdown syntax exactly, but turning it off makes newlines work properly
        let editedMarkdown = markdown.replaceAll("\n", "  \n");
        return marked.parse(editedMarkdown);
    }
}

// TODO: Move all the page-filling functions into a separate file?

/**
 * Fills in placeholders in the Core page's HTML.
 * @param {string} page The default Core page.
 * @returns {Promise<string>}
 */
async function fillCorePage(page) {
    let infoTable = await dbAll("SELECT * from info ORDER BY rowid ASC");

    page = page.replaceAll("[placeholder-title]", await getInfo("title"));
    page = page.replaceAll("[placeholder-subtitle]", await getInfo("subtitle"));
    page = page.replaceAll("[placeholder-logo]", await getInfo("logo"));
    page = page.replaceAll("[placeholder-styles]", `
        <link rel="icon" type="image/x-icon" href="${infoTable.find(item => item.id == "icon").value}">
        <link href="https://fonts.cdnfonts.com/css/br-segma" rel="stylesheet">
        <link href="https://fonts.cdnfonts.com/css/manjari-2" rel="stylesheet">
        <link href="https://fonts.cdnfonts.com/css/red-hat-mono" rel="stylesheet">
        <style>
            :root {
                --background-color: ${infoTable[3].value};
                --header-color: ${infoTable[4].value};
                --sidebar-color: ${infoTable[5].value};
                --border-color: ${infoTable[6].value};
                --container-color: ${infoTable[7].value};
                --button-hover-color: ${infoTable[8].value};
                --button-click-color: ${infoTable[9].value};
                --corner-rounding: ${infoTable[10].value};
                --sidebar-width: ${infoTable[11].value};
                --content-width: ${infoTable[12].value};
                --primary-font: ${infoTable[13].value};
                --primary-font-weight: ${infoTable[14].value};
                --primary-font-size: ${infoTable[15].value};
                --primary-font-color: ${infoTable[16].value};
                --secondary-font: ${infoTable[17].value};
                --secondary-font-weight: ${infoTable[18].value};
                --secondary-font-size: ${infoTable[19].value};
                --secondary-font-color: ${infoTable[20].value};
                --tertiary-font: ${infoTable[21].value};
                --tertiary-font-weight: ${infoTable[22].value};
                --tertiary-font-size: ${infoTable[23].value};
                --tertiary-font-color: ${infoTable[24].value};
                --code-font: ${infoTable[25].value};
                --code-font-weight: ${infoTable[26].value};
                --code-font-size: ${infoTable[27].value};
                --code-font-color: ${infoTable[28].value};
            }
        </style>
    `);

    page = page.replaceAll("[placeholder-sidebar]", parseMarkdown((await getPost("sidebar")).content));

    return page;
}

/**
 * Generates HTML for the List page.
 * @param {Array} posts The posts to fill the page with.
 * @returns {Promise<string>}
 */
async function generateListPage(posts) {

    let postsHtmlString = "";

    for (let post of posts) {
        let postString = listPagePost;

        let creationDate = new Date(Math.round(post.created_at)).toLocaleString();
        let modifiedDate = new Date(Math.round(post.modified_at)).toLocaleString();

        postString = postString.replaceAll("[placeholder-title]", post.title);
        postString = postString.replaceAll("[placeholder-created]", "Created on " + (creationDate == "Invalid Date" ? post.created_at : creationDate));
        postString = postString.replaceAll("[placeholder-modified]", "Last modified on " + (modifiedDate == "Invalid Date" ? post.modified_at : modifiedDate));
        postString = postString.replaceAll("[placeholder-likes]", post.likes);
        postString = postString.replaceAll("[placeholder-id]", post.id);
        postString = postString.replace("[placeholder-content]", parseMarkdown(post.content));
        if (post.type == 2) {
            postString = postString.replaceAll("[placeholder-icon-src]", "/assets/hidden.svg");
            postString = postString.replaceAll("[placeholder-icon-title]", "Unlisted Post");
            postString = postString.replaceAll("[placeholder-icon-visible]", "");
        } else if (post.type == 3) {
            postString = postString.replaceAll("[placeholder-icon-src]", "/assets/pin.svg");
            postString = postString.replaceAll("[placeholder-icon-title]", "Pinned");
            postString = postString.replaceAll("[placeholder-icon-visible]", "");
        } else {
            postString = postString.replaceAll("[placeholder-icon-src]", "");
            postString = postString.replaceAll("[placeholder-icon-title]", "");
            postString = postString.replaceAll("[placeholder-icon-visible]", "hidden");
        }

        postsHtmlString += postString;
    }

    return corePage.replaceAll("[placeholder-content]", listPage.replaceAll("[placeholder-content]", postsHtmlString));
}

/**
 * Generates HTML for a post's Post page.
 * @param {string} id 
 * @returns {Promise<string>}
 */
async function generatePostPage(id) {
    let post = await getPost(id);

    let newPostPage = postPage;

    newPostPage = newPostPage.replaceAll("[placeholder-title]", post.title);

    let creationDate = new Date(Math.round(post.created_at)).toLocaleString();
    let modifiedDate = new Date(Math.round(post.modified_at)).toLocaleString();

    newPostPage = newPostPage.replaceAll("[placeholder-created]", "Created on " + (creationDate == "Invalid Date" ? post.created_at : creationDate));
    newPostPage = newPostPage.replaceAll("[placeholder-modified]", "Last modified on " + (modifiedDate == "Invalid Date" ? post.modified_at : modifiedDate));
    newPostPage = newPostPage.replaceAll("[placeholder-likes]", post.likes);
    newPostPage = newPostPage.replaceAll("[placeholder-id]", post.id);
    newPostPage = newPostPage.replace("[placeholder-content]", parseMarkdown(post.content));
    if (post.type == 2) {
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-src]", "/assets/hidden.svg");
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-title]", "Unlisted Post");
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-visible]", "");
    } else if (post.type == 3) {
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-src]", "/assets/pin.svg");
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-title]", "Pinned");
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-visible]", "");
    } else {
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-src]", "");
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-title]", "");
        newPostPage = newPostPage.replaceAll("[placeholder-post-icon-visible]", "hidden");
    }
    newPostPage = newPostPage.replaceAll("[placeholder-post-icon-src]", post.content);

    return corePage.replaceAll("[placeholder-content]", newPostPage);
}

/**
 * Generates HTML for the Search page.
 * @returns {string}
 */
function generateSearchPage() {
    return corePage.replaceAll("[placeholder-content]", searchPage);
}

/**
 * Generates HTML for the 404 page.
 * @returns {Promise<string>}
 */
async function generate404Page() {
    notFoundPage = notFoundPage.replaceAll("[placeholder-content]", parseMarkdown((await getPost("404")).content));
    return corePage.replaceAll("[placeholder-content]", notFoundPage);
}



// TODO: Replace these synchronous reads with async reads
async function loadPageFiles() {
    corePage = await fillCorePage(fs.readFileSync(path.join(filesRoot, "public", "pages", "core", "core.html"), "utf-8"));

    listPage = fs.readFileSync(path.join(filesRoot, "public", "pages", "list", "list.html"), "utf-8");
    listPagePost = fs.readFileSync(path.join(filesRoot, "public", "pages", "list", "listpost.html"), "utf-8");

    postPage = fs.readFileSync(path.join(filesRoot, "public", "pages", "post", "post.html"), "utf-8");

    searchPage = fs.readFileSync(path.join(filesRoot, "public", "pages", "search", "search.html"), "utf-8");
    searchPage = generateSearchPage();

    notFoundPage = fs.readFileSync(path.join(filesRoot, "public", "pages", "404.html"), "utf-8");
    notFoundPage = await generate404Page();
}

// Handlers

/**
 * Registers the regular server routes.
 */
function registerRoutes() {

    app.post("/api/create", async (req, res) => {
        try {
            if (!req.body?.token) {
                res.status(401).send("This type of request must be authenticated.");
                return;
            }

            if (validateToken(req.body.token)) {
                if (!req.body.title || req.body.title == "") {
                    res.status(400).send("Post title cannot be empty.");
                    return;
                }

                let createdPost = await createPost(req.body.type, req.body.title, req.body.content);
                res.status(201).send(createdPost.id);
            } else {
                res.status(401).send("Invalid session token.");
            }
        } catch (err) {
            res.status(500).send(err.message);
            console.error(err);
        }
    });

    app.put("/api/modify", async (req, res) => {
        try {
            if (!req.body?.token) {
                res.status(401).send("This type of request must be authenticated.");
                return;
            }

            if (validateToken(req.body.token)) {

                if (!req.body?.id) {
                    res.status(400).send("Edit requests must have an ID.");
                    return;
                }

                if (!req.body.title || req.body.title == "") {
                    res.status(400).send("Post title cannot be empty.");
                    return;
                }

                let editedPost = await modifyPost(req.body.id, req.body.type, req.body.title, req.body.content);

                // Update pages if certain posts were updated
                if (req.body.id == "sidebar" || req.body.id == "404") {
                    await loadPageFiles();
                }

                res.status(200).send(editedPost.id);
            } else {
                res.status(401).send("Password is incorrect.");
            }
        } catch (err) {
            res.status(500).send(err.message);
            console.error(err);
        }
    });

    app.delete("/api/delete", async (req, res) => {
        try {
            if (!req.body?.token) {
                res.status(401).send("This type of request must be authenticated.");
                return;
            }

            if (validateToken(req.body.token)) {
                if (!req.body.id) {
                    res.status(400).send("Delete requests must have an ID.");
                    return;
                }
                let deletedPost = await deletePost(req.body.id);
                res.status(200).send(deletedPost.id);
            } else {
                res.status(401).send("Password is incorrect.");
            }
        } catch (err) {
            res.status(500).send(err.message);
            console.error(err);
        }
    });

    app.put("/api/updateinfo", async (req, res) => {
        try {
            if (!req.body?.token) {
                res.status(401).send("This type of request must be authenticated.");
                return;
            }

            if (validateToken(req.body.token)) {
                let queryParams = req.body;
                for (let i in queryParams) {
                    await dbGet("UPDATE info SET value = ? WHERE id = ? RETURNING *", [queryParams[i], i]); // NOSONAR
                }
                res.sendStatus(200);
            } else {
                res.status(401).send("Password is incorrect.");
            }
        } catch (err) {
            res.status(500).send(err.message);
            console.error(err);
        }
    });

    app.get("/api/post/:postid", async (req, res) => {
        try {
            let post = await getPost(req.params.postid);
            if (post) {
                res.status(200).send(post);
            } else {
                res.status(400).send("Post " + req.params.postid + " does not exist.");
            }
        } catch (err) {
            console.error(err);
            res.status(500).send(err.message);
        }
    });

    // TODO: Implement different search types (exact, case-sensitive, words don't have to be together, etc)
    app.get("/api/search", async (req, res) => {

        let queryParams = req.query;

        if (!(queryParams?.query && queryParams?.type)) {
            return res.status(400).send("Search queries must have a type and a query.");
        }

        let queryStr = queryParams.query;
        let type = queryParams.type;
        let startDate = queryParams.startDate;
        let endDate = queryParams.endDate;

        let dbString = "SELECT * FROM posts WHERE ";
        let dbStringParams = [`%${queryStr}%`];

        if (type == 1) {
            dbString += "(LOWER(title) LIKE LOWER(?))";
        } else if (type == 2) {
            dbString += "(LOWER(content) LIKE LOWER(?))";
        } else if (type == 3) {
            dbString += "(LOWER(title) LIKE LOWER(?) OR LOWER(content) LIKE LOWER(?))";
            dbStringParams.push(`%${queryStr}%`);
        } else {
            return res.status(400).send("Invalid search type.");
        }

        if (startDate) {
            if (!Number.isNaN(Number.parseFloat(startDate))) {
                dbString += " AND (created_at >= ?)";
                dbStringParams.push(startDate);
            } else {
                return res.status(400).send("Start Date must be a number.");
            }
        }

        if (endDate) {
            if (!Number.isNaN(Number.parseFloat(endDate))) {
                dbString += " AND (created_at <= ?)"
                dbStringParams.push(endDate);
            } else {
                return res.status(400).send("End Date must be a number.");
            }
        }

        try {
            res.status(200).send(await dbAll(dbString, dbStringParams));
        } catch (err) {
            console.error(err);
            res.status(500).send(err.message);
        }
    });

    app.post("/api/like/:postid", async (req, res) => {
        try {
            let currentLikeCount = await dbGet("SELECT likes FROM posts WHERE id = ?", [req.params.postid]);
            if (currentLikeCount) {
                let postObject = await dbGet("UPDATE posts SET likes = ? WHERE id = ? RETURNING *", [currentLikeCount.likes + 1, req.params.postid]);
                return res.status(200).send(postObject.likes);
            } else {
                return res.status(400).send("Invalid post ID.");
            }
        } catch (err) {
            console.error(err);
            res.status(500).send(err.message);
        }
    });

    app.get("/api/posts", async (req, res) => {
        try {
            // Pinned posts at the top
            let postsObject = (await dbAll("SELECT * FROM posts WHERE type = 3 ORDER BY created_at DESC")).concat((await dbAll("SELECT * FROM posts WHERE type == 1 ORDER BY created_at DESC")));
            res.status(200).send(postsObject);
        } catch (err) {
            console.error(err);
            res.status(500).send(err.message);
        }
    });

    app.get("/api/postcount", async (req, res) => {
        try {
            res.status(200).send(await dbGet("SELECT COUNT() FROM posts WHERE type = 1"));
        } catch (err) {
            console.error(err);
            res.status(500).send(err.message);
        }
    });

    app.get("/api/info/:infoid", async (req, res) => {
        try {
            let info = await getInfo(req.params.infoid);
            if (!info) {
                res.status(400).send("Invalid Info ID.");
            } else {
                res.status(200).send(info);
            }
        } catch (err) {
            console.error(err);
            res.status(500).send(err.message);
        }
    });

    app.get("/api/info", async (req, res) => {
        try {
            res.status(200).send(await dbAll("SELECT * FROM info"));
        } catch (err) {
            console.error(err);
            res.status(500).send(err.message);
        }
    });

    // TODO: Clean orphaned uploads??
    app.post("/api/upload", upload.single("file"), async (req, res) => {

        try {

            if (!req.file) {
                res.status(400).send("Server did not recieve a file.");
                return;
            }

            let originalName = req.file.originalname;
            let originalNameParts = originalName.split(".");
            let extension = originalNameParts[originalNameParts.length - 1];

            let parsedFile = fs.readFileSync(req.file.path);

            let fileHash = await sha256(parsedFile);

            if (fs.readdirSync("public/uploads").some(item => item.includes(fileHash))) {
                fs.unlinkSync(req.file.path);
                res.status(200).send("/uploads/" + fileHash + "." + extension);
            } else {
                fs.renameSync(req.file.path, "public/uploads/" + fileHash + "." + extension);
                res.status(201).send("/uploads/" + fileHash + "." + extension);
            }
        } catch (err) {
            res.status(500).send(err.message);
        }
    });

    app.post("/api/login", async (req, res) => {
        if (!req.body?.password) {
            res.status(401).send("This type of request must be authenticated.");
            return;
        }

        try {
            if (bcrypt.compareSync(req.body.password, passwordHash)) {
                let newToken = generateHex(20);
                let newTokenHash = await sha256(newToken);

                sessionTokens.push({ "hash": newTokenHash, "date": Date.now() });

                res.status(200).send(newToken);
            } else {
                res.status(401).send("Password is incorrect.");
            }
        } catch (err) {
            console.error(err);
            res.status(500).send(err.message);
        }
    });

    app.get("/post/:postid", async (req, res) => {
        res.type("html").send(await generatePostPage(req.params.postid));
    });

    app.get("/edit", (req, res) => {
        res.type("html").send(indexFile);
    });

    app.get("/search", async (req, res) => {

        // TODO: Turn this into a function instead of duplicating it
        if (req.query) {
            let queryParams = req.query;

            if (!(queryParams?.query && queryParams?.type)) {
                return res.status(400).send("Search queries must have a type and a query.");
            }

            let queryStr = queryParams.query;
            let type = queryParams.type;
            let startDate = queryParams.startDate;
            let endDate = queryParams.endDate;

            let dbString = "SELECT * FROM posts WHERE ";
            let dbStringParams = [`%${queryStr}%`];

            if (type == 1) {
                dbString += "(LOWER(title) LIKE LOWER(?))";
            } else if (type == 2) {
                dbString += "(LOWER(content) LIKE LOWER(?))";
            } else if (type == 3) {
                dbString += "(LOWER(title) LIKE LOWER(?) OR LOWER(content) LIKE LOWER(?))";
                dbStringParams.push(`%${queryStr}%`);
            } else {
                return res.status(400).send("Invalid search type.");
            }

            if (startDate) {
                if (!Number.isNaN(Number.parseFloat(startDate))) {
                    dbString += " AND (created_at >= ?)";
                    dbStringParams.push(startDate);
                } else {
                    return res.status(400).send("Start Date must be a number.");
                }
            }

            if (endDate) {
                if (!Number.isNaN(Number.parseFloat(endDate))) {
                    dbString += " AND (created_at <= ?)"
                    dbStringParams.push(endDate);
                } else {
                    return res.status(400).send("End Date must be a number.");
                }
            }

            try {
                res.type("html").send(await generateListPage(await dbAll(dbString, dbStringParams)));
                // res.status(200).send(await dbAll(dbString, dbStringParams));
            } catch (err) {
                console.error(err);
                res.status(500).send(err.message);
            }
        } else {
            res.type("html").send(searchPage);
        }
    });

    app.get("/settings", (req, res) => {
        res.type("html").send(indexFile);
    });

    app.get("/login", (req, res) => {
        res.type("html").send(indexFile);
    });

    app.get("/old", (req, res) => {
        res.type("html").send(indexFile);
    });

    app.get("/", async (req, res) => {
        res.type("html").send(await generateListPage((await dbAll("SELECT * FROM posts WHERE type = 3 ORDER BY created_at DESC")).concat((await dbAll("SELECT * FROM posts WHERE type == 1 ORDER BY created_at DESC")))));
    });

    app.use("/uploads", express.static(path.join(filesRoot, "public", "uploads")));

    app.use(express.static(path.join(__dirname, "public"), {
        index: false
    }));

    // 404 page
    app.all('/{*splat}', async (req, res) => {
        res.type("html").send(notFoundPage);
    });

}

// Main

async function start() {

    let onboarded = true;

    await loadDatabase("verbena.db");
    try {
        if (!(await dbGet("SELECT value FROM info WHERE id = 'setup'"))) {
            console.log("Running first-time database setup.");
            await runInitialSetup();
        }
        if (!(await dbGet("SELECT value FROM info WHERE id = 'onboarded'"))) {
            console.log("Queued onboarding.");
            onboarded = false;
        }
    } catch (err) {
        console.error(err.message);
    }

    await loadPageFiles();

    await injectIndexStyles();

    passwordHash = (await dbGet("SELECT value FROM info WHERE id = 'password-hash'")).value;

    app.listen(PORT, function () {
        console.log(`Server is online at 127.0.0.1:${PORT}`);

        if (!onboarded) {
            void runOnboarding();
        } else {
            registerRoutes()
        }

        // Clear tokens that are older than 30 days every 24 hours
        setInterval(async () => {
            let currentTime = Date.now();
            for (let i = sessionTokens.length - 1; i >= 0; i--) {
                if (currentTime - sessionTokens[i].date > 2592000000) {
                    sessionTokens.splice(i, 1);
                }
            }
        }, 86400000);
    });
}

start().catch((err) => {
    console.error(err);
});

if (DEBUG) {
    console.log("Debug Mode enabled.");
    setInterval(async () => {
        await injectIndexStyles();
    }, 100);
}
