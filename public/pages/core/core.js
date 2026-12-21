const imageViewer = document.getElementById("image-viewer");
const imageViewerImage = document.getElementById("image-viewer-image");
const imageViewerAlt = document.getElementById("image-viewer-alt");

const sidebarJavascriptNotice = document.getElementById("sidebar-javascript-notice");

const headerSearchbar = document.getElementById("header-searchbar");
const headerSearchbarButton = document.getElementById("header-searchbar-button");

headerSearchbar.addEventListener("keydown", async function (event) {
    if (event.code === "Enter") {
        headerSearchbarButton.click();
    }
});

headerSearchbarButton.addEventListener("click", async function () {
    window.location.href = "/search?type=1&query=" + headerSearchbar.value
});

imageViewer.addEventListener("click", function () {
    imageViewer.style.display = "none";
});

imageViewerAlt.addEventListener("click", function (event) {
    event.stopPropagation();
});

imageViewerImage.addEventListener("click", function (event) {
    event.stopPropagation();
});

window.addEventListener("DOMContentLoaded", function () {
    sidebarJavascriptNotice.style.display = "none";
});

// Core Functions

/**
 * Fetches data from an API endpoint.
 * @param {string} endpoint 
 * @param {JSON} data 
 * @returns {Promise} The data in the proper format.
 * @throws Will throw an error if the server fails to respond, or responds with a status code above 400.
 */
async function fetchApi(endpoint, data) {

    let response = await fetch("/api/" + endpoint, data);

    if (response) {
        if (response.ok) {
            let contentType = response.headers.get("content-type");

            if (contentType.includes("application/json")) {
                return await response.json();
            } else {
                return await response.text();
            }
        } else {
            throw new Error(`/api/${endpoint}: Status Code ${response.status} - ${await response.text()}`);
        }
    } else {
        throw new Error(`/api/${endpoint}: Server did not respond.`);
    }
}

/**
 * Sets a cookie in browser storage.
 * @param {string} name 
 * @param {string} value 
 * @param {number} days The number of days until the cookie expires.
 */
function setCookie(name, value, days) {
    const d = new Date();
    d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    document.cookie = name + "=" + value + ";" + expires + ";path=/";
}

/**
 * Retrieves a cookie from browser storage.
 * @param {string} name 
 * @returns {string}
 */
function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let c of ca) {
        while (c.startsWith(' ')) c = c.substring(1, c.length);
        if (c.startsWith(nameEQ)) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

/**
 * Fetches a post from the server.
 * @param {string} id
 * @returns {Promise<JSON>}
 */
async function getPost(id) {
    return await fetchApi(`post/${id}`);
}
