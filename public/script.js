const sidebar = document.getElementById("sidebar-post-container");
const imageViewer = document.getElementById("image-viewer");
const imageViewerImage = document.getElementById("image-viewer-image");
const imageViewerAlt = document.getElementById("image-viewer-alt");

const listPageClear = document.createElement('button');
listPageClear.className = "normal-text text-button";
listPageClear.innerText = "Clear Search";

const headerLogo = document.getElementById("header-logo");
const headerLogoLink = document.getElementById("header-logo-link");
const headerTitle = document.getElementById("header-title");
const headerSubtitle = document.getElementById("header-subtitle");
const headerSearchbarLabel = document.getElementById("header-searchbar-label");
const headerSearchbar = document.getElementById("header-searchbar");
const headerSearchbarButton = document.getElementById("header-searchbar-button");
const headerSearchbarAdvanced = document.getElementById("header-searchbar-advanced");

const listPage = document.getElementById("list-page");
const listPagePost = document.getElementById("list-page-post");

const postPage = document.getElementById("post-page");
const postPageReturn = document.getElementById("post-page-return");
const postPageTitle = document.getElementById("post-page-title");
const postPageIcon = document.getElementById("post-page-icon");
const postPageContent = document.getElementById("post-page-content");
const postPageCreated = document.getElementById("post-page-created");
const postPageModified = document.getElementById("post-page-modified");
const postPageLike = document.getElementById("post-page-like");
const postPageLikeText = document.getElementById("post-page-like-text");
const postPageId = document.getElementById("post-page-id");
const postPageRaw = document.getElementById("post-page-raw");
const postPageEdit = document.getElementById("post-page-edit");
const postPageDelete = document.getElementById("post-page-delete");

const editPage = document.getElementById("edit-page");
const editPageInputs = document.getElementById("edit-page-inputs");
const editPageInputsOpen = document.getElementById("edit-page-inputs-open");
const editPageTitle = document.getElementById("edit-page-title");
const editPageReturn = document.getElementById("edit-page-return");
const editPagePostReturn = document.getElementById("edit-page-post-return");
const editPageIdInput = document.getElementById("edit-page-id-input");
const editPageLoad = document.getElementById("edit-page-load");
const editPageTitleInput = document.getElementById("edit-page-title-input");
const editPageContentInput = document.getElementById("edit-page-content-input");
const editPageTypeInput = document.getElementById("edit-page-type-input");
const editPageSave = document.getElementById("edit-page-save");
const editPageNotice = document.getElementById("edit-page-notice");

const editPagePreview = document.getElementById("edit-page-preview");
const editPagePreviewOpen = document.getElementById("edit-page-preview-open");
const editPagePreviewTitle = document.getElementById("edit-page-preview-title");
const editPagePreviewContainer = document.getElementById("edit-page-preview-container");

const editPageUpload = document.getElementById("edit-page-upload");
const editPageUploadOpen = document.getElementById("edit-page-upload-open");
const editPageUploadInput = document.getElementById("edit-page-upload-input");
const editPageUploadSave = document.getElementById("edit-page-upload-save");
const editPageUploadResponse = document.getElementById("edit-page-upload-response");
const editPageUploadCode = document.getElementById("edit-page-upload-code");
const editPageUploadPreview = document.getElementById("edit-page-upload-preview");
const editPageUploadAlt = document.getElementById("edit-page-upload-alt");
const editPageEmpty = document.getElementById("edit-page-empty");

const searchPage = document.getElementById("search-page");
const searchPageReturn = document.getElementById("search-page-return");
const searchPageInput = document.getElementById("search-page-input");
const searchPageInputClear = document.getElementById("search-page-input-clear");
const searchPageTypeSelect = document.getElementById("search-page-type-select");
const searchPageStartSelect = document.getElementById("search-page-start-select");
const searchPageStartClear = document.getElementById("search-page-start-clear");
const searchPageEndSelect = document.getElementById("search-page-end-select");
const searchPageEndClear = document.getElementById("search-page-end-clear");
const searchPageSubmit = document.getElementById("search-page-submit");
const searchPageResponse = document.getElementById("search-page-response");

const settingsPage = document.getElementById("settings-page");

const settingsPageSidebarMyBlog = document.getElementById("settings-page-sidebar-my-blog");
const settingsPageSidebarCustomization = document.getElementById("settings-page-sidebar-customization");

const settingsPageMyBlog = document.getElementById("settings-page-my-blog");
const settingsPageMyBlogInfo = document.getElementById("settings-page-my-blog-info");
const settingsPageMyBlogInfoLogo = document.getElementById("settings-page-my-blog-info-logo");
const settingsPageMyBlogInfoTitle = document.getElementById("settings-page-my-blog-info-title");
const settingsPageMyBlogInfoSubtitle = document.getElementById("settings-page-my-blog-info-subtitle");

const settingsPageMyBlogEdit = document.getElementById("settings-page-my-blog-edit");
const settingsPageMyBlogEditTitle = document.getElementById("settings-page-my-blog-edit-title");
const settingsPageMyBlogEditSubtitle = document.getElementById("settings-page-my-blog-edit-subtitle");
const settingsPageMyBlogEditLogo = document.getElementById("settings-page-my-blog-edit-logo");
const settingsPageMyBlogEditIcon = document.getElementById("settings-page-my-blog-edit-icon");
const settingsPageMyBlogSave = document.getElementById("settings-page-my-blog-save");

const settingsPageMyBlogButton = document.getElementById("settings-page-my-blog-button");

const settingsPageCustomization = document.getElementById("settings-page-customization");
const settingsPageCustomizationColorsInputs = [
    document.getElementById("settings-page-customization-colors-background"),
    document.getElementById("settings-page-customization-colors-header"),
    document.getElementById("settings-page-customization-colors-sidebar"),
    document.getElementById("settings-page-customization-colors-border"),
    document.getElementById("settings-page-customization-colors-container"),
    document.getElementById("settings-page-customization-colors-button-hover"),
    document.getElementById("settings-page-customization-colors-button-click")
];
const settingsPageCustomizationMiscInputs = [
    document.getElementById("settings-page-customization-misc-border"),
    document.getElementById("settings-page-customization-misc-sidebar")
];
const settingsPageCustomizationSave = document.getElementById("settings-page-customization-save");

const notFoundPage = document.getElementById("404-page");
const notFoundPageContent = document.getElementById("404-page-content");

const errorPage = document.getElementById("error-page");
const errorPageText = document.getElementById("error-page-text");
const errorPageReturn = document.getElementById("error-page-return");

const styleRoot = document.querySelector(":root");

let postViewId = "";
let currentPost;
let postViewType = 1;
let stateNum = 0;
let cachedPosts;
let cachedInfo;
let token = "";

let previousScroll = 0;

let faithfulMarkdown = false;

// https://stackoverflow.com/questions/78319359/
window.history.scrollRestoration = "manual";

// Functions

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
 * Populates the Image Viewer with an image Element's information.
 * @param {Element} image
 */
function showImageViewer(image) {
    imageViewer.style.display = "flex";
    imageViewerImage.setAttribute("src", image.src);
    imageViewerImage.setAttribute("alt", image.alt);
    imageViewerImage.setAttribute("title", image.alt);
    if (image.alt) {
        imageViewerAlt.innerText = image.alt;
    } else {
        imageViewerAlt.innerText = "[ No Title ]";
    }
}

/**
 * Handles a Return button press.
 */
async function handleReturn() {
    try {
        showListPage(true, (cachedPosts ? null : await getAllPosts()), previousScroll);
        previousScroll = 0;
    } catch (err) {
        showError(err);
    }
}

/**
 * Hides all pages in the content area.
 */
function hideAllPages() {
    listPage.style.display = "none";
    postPage.style.display = "none";
    editPage.style.display = "none";
    notFoundPage.style.display = "none";
    searchPage.style.display = "none";
    settingsPage.style.display = "none";
    errorPage.style.display = "none";
}

/**
 * Populates the Post page with a post.
 * @param {JSON} post 
 */
function populatePostPage(post) {
    postPageTitle.innerText = post.title;

    if (post.type == 2) {
        postPageIcon.setAttribute("src", "/assets/hidden.svg");
        postPageIcon.setAttribute("alt", "Unlisted Post");
        postPageIcon.setAttribute("title", "Unlisted Post");
        postPageIcon.style.display = "block";
    } else if (post.type == 3) {
        postPageIcon.setAttribute("src", "/assets/pin.svg");
        postPageIcon.setAttribute("alt", "Pinned Post");
        postPageIcon.setAttribute("title", "Pinned Post");
        postPageIcon.style.display = "block";
    } else {
        postPageIcon.style.display = "none";
    }

    postPageContent.innerHTML = parseMarkdown(post.content);
    let creationDate = new Date(Math.round(post.created_at)).toLocaleString();
    let modifiedDate = new Date(Math.round(post.modified_at)).toLocaleString();
    postPageCreated.innerText = "Created on " + (creationDate == "Invalid Date" ? post.created_at : creationDate);
    postPageModified.innerText = "Last modified on " + (modifiedDate == "Invalid Date" ? post.modified_at : modifiedDate);
    postPageLikeText.innerText = post.likes;
    postPageId.innerText = post.id;
    postViewId = post.id;

    let images = postPageContent.getElementsByTagName("img");

    for (let i of images) {
        i.addEventListener("click", function () {
            showImageViewer(i);
        });

        i.style.cursor = "pointer";
        i.setAttribute("title", i.getAttribute("alt"));
    }
}

/**
 * Populates the Edit page with a post.
 * @param {JSON} post
 */
function populateEditPage(post) {
    editPageIdInput.value = post.id;
    editPageTypeInput.selectedIndex = post.type - 1;
    if (post.type == 4) {
        editPageTypeInput.disabled = true;
        editPageTypeInput.style.cursor = "not-allowed";
        editPagePostReturn.style.display = "none";
        editPageTitleInput.style.cursor = "not-allowed";
    } else {
        editPageTypeInput.disabled = false;
        editPageTypeInput.style.cursor = "pointer";
        editPagePostReturn.innerText = "Post " + post.id;
        editPagePostReturn.style.display = "inline-block";
        editPageTitleInput.style.cursor = "text";
    }
    editPageTitleInput.value = post.title;
    editPageContentInput.value = post.content;
    postViewId = post.id;
}

/**
 * Creates a Element for a post (to be added to the List page).
 * @param {JSON} post 
 * @returns {Element}
 */
function createPostElement(post) {

    let postElement = listPagePost.cloneNode(true);
    postElement.id = "post-" + post.id;
    postElement.style.display = "block";

    let postElementTitle = postElement.querySelector("#list-page-post-title");
    postElementTitle.innerText = post.title;
    postElementTitle.href = "/post/" + post.id;
    postElementTitle.addEventListener("click", async function (event) {
        // Stop the link from actually redirecting
        event.preventDefault();

        showPostPage(true, post);
    });

    if (post.type == 3) {
        let postElementIcon = postElement.querySelector("#list-page-post-icon");
        postElementIcon.setAttribute("src", "/assets/pin.svg");
        postElementIcon.setAttribute("alt", "Pin");
        postElementIcon.setAttribute("title", "Pinned Post");
        postElementIcon.style.display = "inline";
    }

    let postElementContent = postElement.querySelector("#list-page-post-content");
    postElementContent.innerHTML = parseMarkdown(post.content);

    let postElementCreated = postElement.querySelector("#list-page-post-created");
    let creationDate = new Date(Math.round(post.created_at)).toLocaleString();
    postElementCreated.innerText = "Created on " + (creationDate == "Invalid Date" ? post.created_at : creationDate);

    let postElementModified = postElement.querySelector("#list-page-post-modified");
    let modifiedDate = new Date(Math.round(post.modified_at)).toLocaleString();
    postElementModified.innerText = "Last modified on " + (modifiedDate == "Invalid Date" ? post.modified_at : modifiedDate);

    let postElementLike = postElement.querySelector("#list-page-post-like");
    let postElementLikeText = postElementLike.querySelector("#list-page-post-like-text");
    postElementLikeText.innerText = post.likes;
    postElementLike.addEventListener("click", async function () {
        await likePost(post.id, postElementLikeText);
    });

    let images = postElementContent.getElementsByTagName("img");
    for (let i of images) {
        i.addEventListener("click", function () {
            showImageViewer(i);
        });

        i.style.cursor = "pointer";
        i.setAttribute("title", i.getAttribute("alt"));
    }

    return postElement;
}

/**
 * Populates the List page with post elements.
 * @param {JSON} posts 
 * @param {boolean} search Whether the Clear Search button should be shown.
 */
function populateListPage(posts, search) {

    listPage.innerHTML = "";

    if (search) {

        if (posts == "") {
            listPage.innerHTML = "<p class='large-text page-title'>No posts were found for your search.</p>";
        }

        let node = listPageClear.cloneNode(true);
        node.addEventListener("click", async function () {
            showListPage(true, await getAllPosts());
        });
        listPage.appendChild(node);
    }

    for (let post of posts) {
        let postElement = createPostElement(post);
        listPage.appendChild(postElement);
        listPage.appendChild(document.createElement("hr"));
    }
}

/**
 * Populates the Settings page.
 */
async function populateSettingsPage() {

    settingsPageMyBlogInfoTitle.innerText = await getInfo("title");
    settingsPageMyBlogInfoSubtitle.innerText = await getInfo("subtitle");
    settingsPageMyBlogInfoLogo.src = await getInfo("logo");
    settingsPageMyBlogInfoLogo.alt = await getInfo("title") + " Logo";
    settingsPageMyBlogInfoLogo.title = await getInfo("title") + " Logo";

    settingsPageMyBlogEditTitle.value = await getInfo("title");
    settingsPageMyBlogEditSubtitle.value = await getInfo("subtitle");
    // settingsPageMyBlogEditLogo.value = await getInfo("logo");
    // settingsPageMyBlogEditIcon.setAttribute("placeholder", await getInfo("icon"));   

    let styles = getComputedStyle(styleRoot);
    settingsPageCustomizationColorsInputs[0].value = styles.getPropertyValue("--background-color");
    settingsPageCustomizationColorsInputs[1].value = styles.getPropertyValue("--header-color");
    settingsPageCustomizationColorsInputs[2].value = styles.getPropertyValue("--sidebar-color");
    settingsPageCustomizationColorsInputs[3].value = styles.getPropertyValue("--border-color");
    settingsPageCustomizationColorsInputs[4].value = styles.getPropertyValue("--container-color");
    settingsPageCustomizationColorsInputs[5].value = styles.getPropertyValue("--button-hover-color");
    settingsPageCustomizationColorsInputs[6].value = styles.getPropertyValue("--button-click-color");
    settingsPageCustomizationMiscInputs[0].value = styles.getPropertyValue("--corner-rounding").substring(0, 2);
    settingsPageCustomizationMiscInputs[1].value = styles.getPropertyValue("--sidebar-width").substring(0, 2);
}

/**
 * Shows the List page.
 * @param {boolean} history Whether to log this action in browser history.
 * @param {JSON} posts The posts to be shown.
 * @param {number} scroll The Y position to automatically scroll to on the page.
 * @param {boolean} search Whether the Clear Search button should be shown.
 */
function showListPage(history, posts, scroll, search) {
    hideAllPages();

    if (posts && JSON.stringify(posts) != JSON.stringify(cachedPosts)) {
        populateListPage(posts, search);
        cachedPosts = posts;
    }

    listPage.style.display = "block";

    if (scroll) {
        window.scrollTo(0, scroll);
    }

    if (history) {
        pushHistoryState("/", 1, { "posts": posts, "search": search });
    }
}

/**
 * Shows the Post page.
 */
function showPostPage(history, post) {

    previousScroll = scrollY;

    hideAllPages();

    if (post) {
        populatePostPage(post);
        currentPost = post;
    }

    postViewType = 1;
    postPageRaw.innerText = "View Raw";

    postPage.style.display = "block";
    window.scroll(0, 0);

    if (history) {
        pushHistoryState("/post" + (post?.id ? "/" + post.id : ""), 2, { "post": post });
    }
}

/**
 * Shows the Edit page.
 */
function showEditPage(history, post) {
    hideAllPages();
    editPage.style.display = "block";

    if (post) {
        populateEditPage(post);
    }

    if (editPageTitleInput.value != "") {
        editPagePreviewTitle.innerText = editPageTitleInput.value;
    }

    if (editPageContentInput.value != "") {
        editPagePreviewContainer.innerHTML = parseMarkdown(editPageContentInput.value);
    }

    if (history) {
        pushHistoryState("/edit" + (post?.id ? "?post=" + post.id : ""), 3, { "post": post });
    }
}

/**
 * Shows the Advanced Search page.
 */
function showSearchPage(history) {
    hideAllPages();

    searchPage.style.display = "block";

    if (previousScroll != 0) {
        window.scroll(0, previousScroll);
        previousScroll = 0;
    }

    if (history) {
        pushHistoryState("/search", 4);
    }
}

/**
 * Shows the 404 page.
 */
async function show404Page() {
    hideAllPages();
    let notFoundPost = await getPost("404");
    notFoundPageContent.innerHTML = parseMarkdown(notFoundPost.content);
    notFoundPage.style.display = "block";
}

/**
 * Shows the Error page.
 */
function showErrorPage(message) {
    hideAllPages();

    if (message) {
        errorPageText.innerText = message;
    } else {
        errorPageText.innerText = "An unknown error occurred.";
    }

    errorPage.style.display = "block";
}

/**
 * Shows an error to the user in the console and in the content area.
 */
function showError(err) {
    console.error(err);
    showErrorPage(err.message);
}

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
 * Pushes a new state to the window history.
 * @param {string} url The URL that should be displayed.
 * @param {number} page The page that should be displayed in the content area when this state is popped.
 * @param {JSON} data Extra data for page display when this state is popped.
 */
function pushHistoryState(url, page, data) {
    window.history.pushState({ "page": page, "data": data }, "", url);
}

/**
 * Fetches a post from the server.
 * @param {string} id
 * @returns {Promise<JSON>}
 */
async function getPost(id) {
    return await fetchApi(`post/${id}`);
}

/**
 * Fetches an info key from the server.
 * @param {string} id 
 * @param {boolean} refetch 
 * @returns {Promise<string>}
 */
async function getInfo(id, refetch) {
    if (refetch || !cachedInfo) {
        cachedInfo = await fetchApi("info");
    }

    return cachedInfo[cachedInfo.findIndex(item => item.id == id)].value;
}

/**
 * Gets the current post count from the server.
 * @returns {number}
 */
async function getPostCount() {
    return Number.parseInt(await fetchApi("postcount"));
}

/**
 * Populates the site's header and sidebar.
 */
async function populateMargins() {

    let title = await getInfo("title");
    let subtitle = await getInfo("subtitle");
    let logo = await getInfo("logo");

    headerLogo.src = logo;
    headerLogo.setAttribute("alt", title + " Logo");
    headerLogo.setAttribute("title", title + " Logo");
    headerTitle.innerHTML = title;
    headerSubtitle.innerHTML = subtitle;
    headerSearchbarLabel.innerHTML = "Search " + title;
    document.title = title;

    let sidebarPost = await getPost("sidebar");

    sidebar.innerHTML = parseMarkdown(sidebarPost.content);
}

/**
 * Toggles the visibility of a modal on the Edit page.
 * @param {number} modal The modal to be toggled. 1 = Editor, 2 = Preview, 3 = Files
 */
function toggleEditPageModal(modal) {
    let pageElement;

    switch (modal) {
        case 1:
            pageElement = editPageInputs;
            break;
        case 2:
            pageElement = editPagePreview;
            break;
        case 3:
            pageElement = editPageUpload;
            break;
    }

    if (pageElement.style.display == "none") {
        pageElement.style.display = "block";
    } else {
        pageElement.style.display = "none";
    }

    if (editPageInputs.style.display == "none" && editPagePreview.style.display == "none" && editPageUpload.style.display == "none") {
        editPageEmpty.style.display = "block";
    } else {
        editPageEmpty.style.display = "none";
    }
}

function setSettingsPageModal(modal) {
    settingsPageMyBlog.style.display = "none";
    settingsPageCustomization.style.display = "none";

    switch (modal) {
        case 1:
            settingsPageMyBlog.style.display = "block";
            break;
        case 2:
            settingsPageCustomization.style.display = "block";
            break;
    }
}

/**
 * Creates a new post on the server.
 * @param {number} type 
 * @param {string} title 
 * @param {string} content 
 * @returns {Promise<string>} The new post's ID.
 */
async function createPost(type, title, content) {
    return await fetchApi("create", {
        method: "POST",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({ "token": token, "type": type, "title": title, "content": content }),
    });
}

/**
 * Modifies an existing post on the server.
 * @param {string} id 
 * @param {number} type 
 * @param {string} title 
 * @param {string} content 
 * @returns {Promise<string>} The modified post's ID.
 */
async function modifyPost(id, type, title, content) {
    return await fetchApi("modify", {
        method: "PUT",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({ "token": token, "id": id, "type": type, "title": title, "content": content }),
    });
}

/**
 * Deletes an existing post on the server.
 * @param {number} id 
 * @returns {Promise<boolean>} true if the deletion is successful.
 */
async function deletePost(id) {
    return await fetchApi("delete", {
        method: "DELETE",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({ "token": token, "id": id }),
    });
}

/**
 * Uploads a file to the server.
 * @param {FormData} file FormData containing the file.
 * @returns {Promise<string>} The path to the uploaded file.
 */
async function uploadFile(file) {
    return await fetchApi("upload", {
        method: "POST",
        body: file
    });
}

/**
 * Searches for posts that meet the criteria.
 * @param {number} type 1 = Titles, 2 = Content, 3 = Both
 * @param {string} query 
 * @param {number} startDate 
 * @param {number} endDate 
 * @returns {Promise<JSON>} Matching posts in a JSON object.
 */
async function search(type, query, startDate, endDate) {
    if (!type || !query) {
        throw new Error("Search queries must have a type and a query.");
    }

    return await fetchApi(`search?type=${type}&query=${query}${!Number.isNaN(Number.parseFloat(startDate)) ? "&startDate=" + startDate : ""}${!Number.isNaN(Number.parseFloat(endDate)) ? "&endDate=" + endDate : ""}`);
}

/**
 * Gets a list of all the posts on the server as a JSON object.
 * @returns {Promise<JSON>}
 */
async function getAllPosts() {
    return await fetchApi("posts");
}

/**
 * Populates the List page using a title search.
 */
async function populateSearch() {
    try {
        if (headerSearchbar.value && headerSearchbar.value != "") {

            let searchObject = await search(1, headerSearchbar.value);

            showListPage(false, searchObject, 0, true);

            pushHistoryState("/search?type=1&query=" + headerSearchbar.value, 1, { "posts": searchObject, "search": true });
        } else {
            showListPage(true, await getAllPosts());
        }
    } catch (err) {
        showError(err);
    }
}

/**
 * Likes a post and updates the number on the button that was used to like it.
 * @param {string} id 
 * @param {Element} element 
 */
async function likePost(id, element) {

    if (!getCookie("liked-" + id)) {
        let response = await fetchApi("like/" + id, {
            "method": "POST"
        });

        element.innerText = response;

        setCookie("liked-" + id, "true", 365);
    } else {
        alert("You have already liked this post!");
    }
}

// TODO: Find a better way to handle logins
async function handleLogin() {
    let userPassword = prompt("Enter the password.");
    // TODO: Store this in a more secure way
    try {
        let newToken = await fetchApi("login", {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({ "password": userPassword })
        });
        setCookie("token", newToken, 30);
        alert("Saved new password.");
    } catch (err) {
        alert(err.message);
    }

    window.location.href = "/";
}

// Event Listeners

headerSearchbar.addEventListener("keydown", async function (event) {
    if (event.code === "Enter") {
        headerSearchbarButton.click();
    }
});

headerSearchbarButton.addEventListener("click", async function () {
    await populateSearch();
});

headerSearchbarAdvanced.addEventListener("click", async function () {
    showSearchPage(true);
});

postPageReturn.addEventListener("click", handleReturn);

postPageRaw.addEventListener("click", async function () {
    if (postViewType == 1) {
        postPageContent.innerText = currentPost.content;
        postPageRaw.innerText = "View Formatted";
        postViewType = 2;
    } else {
        postPageContent.innerHTML = parseMarkdown(currentPost.content);
        postPageRaw.innerText = "View Raw";
        postViewType = 1;
    }
});

postPageEdit.addEventListener("click", async function () {

    // We fetch the post again here in case it has changed since the user opened it
    let post;

    try {
        post = await getPost(postViewId);
    } catch (err) {
        showError(err);
        return;
    }

    showEditPage(true, post);
});

editPageIdInput.addEventListener("keydown", function (event) {
    if (event.code === "Enter") {
        editPageLoad.click();
    }
});

editPageLoad.addEventListener("click", async function () {
    if (editPageIdInput.value != "") {
        try {

            let loadedPost = await getPost(editPageIdInput.value.toLowerCase());

            if (editPageIdInput.value.toLowerCase() == "sidebar") {
                loadedPost.special = "sidebar";
            }

            showEditPage(true, loadedPost);
        } catch (err) {
            console.error(err);
            editPageIdInput.value = "";
            editPagePostReturn.style.display = "none";
        }
    } else {
        editPagePostReturn.style.display = "none";
    }
});

editPageTitleInput.addEventListener("input", function () {
    let value = editPageTitleInput.value;
    if (value == "") {
        editPagePreviewTitle.innerText = "Post Preview";
    } else {
        editPagePreviewTitle.innerText = editPageTitleInput.value;
    }
});

editPageContentInput.addEventListener("input", function () {
    let value = editPageContentInput.value;
    if (value == "") {
        editPagePreviewContainer.innerText = "Type something...";
    } else {
        editPagePreviewContainer.innerHTML = parseMarkdown(editPageContentInput.value);
    }
});

editPageUploadAlt.addEventListener("input", function () {
    let imgCode = editPageUploadCode.innerText.split("]").at(-1);
    editPageUploadCode.innerText = `![${editPageUploadAlt.value}]${imgCode}`;
});

postPageLike.addEventListener("click", async function () {
    await likePost(postViewId, postPageLikeText);
});

postPageDelete.addEventListener("click", async function () {

    // TODO: Possibly replace this (and the alert) with a built-in menu
    let confirmation = confirm("Are you sure you want to delete the post? This action cannot be undone.");

    if (!confirmation) {
        return;
    }

    try {
        if (await deletePost(postViewId)) {
            window.location.href = "/";
        }
    } catch (err) {
        console.error(err);
        alert(err.message);
    }
});

editPageReturn.addEventListener("click", handleReturn);

editPagePostReturn.addEventListener("click", async function () {
    showPostPage(true, await getPost(postViewId));
});

editPageInputsOpen.addEventListener("click", function () {
    toggleEditPageModal(1);
});

editPagePreviewOpen.addEventListener("click", function () {
    toggleEditPageModal(2);
})

editPageUploadOpen.addEventListener("click", function () {
    toggleEditPageModal(3);
});

editPageUploadSave.addEventListener("click", async function () {

    if (!editPageUploadInput.files[0]) {
        return;
    }

    let formData = new FormData();
    formData.append("file", editPageUploadInput.files[0]);

    try {
        let path = await uploadFile(formData);

        let imageCode = `![${editPageUploadAlt.value}](${path})`;

        editPageUploadCode.innerText = imageCode;
        editPageUploadPreview.setAttribute("src", path);
        editPageUploadPreview.style.display = "block";

    } catch (err) {
        console.error(err);
        editPageUploadCode.innerText = err.message;
    }
});

editPageSave.addEventListener("click", async function () {
    try {

        let post;

        if (editPageIdInput.value == "") {
            post = await createPost(editPageTypeInput.value, editPageTitleInput.value, editPageContentInput.value);
        } else {
            post = await modifyPost(editPageIdInput.value, editPageTypeInput.value, editPageTitleInput.value, editPageContentInput.value);
        }

        if (post == "sidebar") {
            window.location.href = "/";
        } else if (post == "404") {
            window.location.href = "/404";
        } else {
            window.location.href = "/post/" + post;
        }
    } catch (err) {
        console.error(err);
        editPageNotice.innerText = err.message;
    }
});

searchPageReturn.addEventListener("click", handleReturn);

searchPageInputClear.addEventListener("click", function () {
    searchPageInput.value = "";
});

searchPageStartClear.addEventListener("click", function () {
    searchPageStartSelect.value = "";
});

searchPageEndClear.addEventListener("click", function () {
    searchPageEndSelect.value = "";
});

// TODO: Add a button to the List page during a search to change sort type
searchPageSubmit.addEventListener("click", async function () {
    if (searchPageInput.value == "") {
        return;
    }

    let query = searchPageInput.value;
    let type = Number.parseInt(searchPageTypeSelect.value);
    let startDate = new Date(searchPageStartSelect.value).getTime();
    let endDate = new Date(searchPageEndSelect.value).getTime();

    let searchPosts;

    try {
        searchPosts = await search(type, query, startDate, endDate);

        if (searchPosts == "") {
            searchPageResponse.innerText = "No posts were found for your search.";
        } else {
            showListPage(false, searchPosts, 0, true);
            pushHistoryState(`/search?type=${type}&query=${query}${!Number.isNaN(startDate) ? "&startDate=" + startDate : ""}${!Number.isNaN(endDate) ? "&endDate=" + endDate : ""}`, 1, { "posts": searchPosts, "search": true });

        }
    } catch (err) {
        console.error(err);
        searchPage.innerText = "Error: " + err;
    }

});

settingsPageSidebarMyBlog.addEventListener("click", function () {
    setSettingsPageModal(1);
});

settingsPageSidebarCustomization.addEventListener("click", function () {
    setSettingsPageModal(2);
});

settingsPageMyBlogSave.addEventListener("click", async function () {

    // TODO: Have this function only send one request

    try {
        await fetchApi("updateinfo", {
            method: "PUT",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({
                "token": token,
                "title": settingsPageMyBlogEditTitle.value,
                "subtitle": settingsPageMyBlogEditSubtitle.value
            })
        });

        if (settingsPageMyBlogEditLogo.files[0]) {
            let formData = new FormData();
            formData.append("file", settingsPageMyBlogEditLogo.files[0]);

            let path = await uploadFile(formData);

            await fetchApi("updateinfo", {
                method: "PUT",
                headers: {
                    "Content-type": "application/json"
                },
                body: JSON.stringify({
                    "token": token,
                    "logo": path
                })
            });
        }

        if (settingsPageMyBlogEditIcon.files[0]) {
            let formData = new FormData();
            formData.append("file", settingsPageMyBlogEditIcon.files[0]);

            let path = await uploadFile(formData);

            await fetchApi("updateinfo", {
                method: "PUT",
                headers: {
                    "Content-type": "application/json"
                },
                body: JSON.stringify({
                    "token": token,
                    "icon": path
                })
            });
        }

        window.location.reload();
    } catch (err) {
        alert(err.message);
    }
});

settingsPageMyBlogButton.addEventListener("click", function () {
    if (settingsPageMyBlogEdit.style.display == "block") {
        settingsPageMyBlogEdit.style.display = "none";
        settingsPageMyBlogInfo.style.display = "block";
        settingsPageMyBlogButton.innerText = "Edit Information"
    } else {
        settingsPageMyBlogEdit.style.display = "block";
        settingsPageMyBlogInfo.style.display = "none";
        settingsPageMyBlogButton.innerText = "Cancel"
    }
});

for (let i of settingsPageCustomizationColorsInputs) {
    i.addEventListener("input", function () {
        if (i.id.includes("background")) {
            styleRoot.style.setProperty("--background-color", i.value);
        } else if (i.id.includes("header")) {
            styleRoot.style.setProperty("--header-color", i.value);
        } else if (i.id.includes("sidebar")) {
            styleRoot.style.setProperty("--sidebar-color", i.value);
        } else if (i.id.includes("border")) {
            styleRoot.style.setProperty("--border-color", i.value);
        } else if (i.id.includes("container")) {
            styleRoot.style.setProperty("--container-color", i.value);
        } else if (i.id.includes("button-hover")) {
            styleRoot.style.setProperty("--button-hover-color", i.value);
        } else if (i.id.includes("button-click")) {
            styleRoot.style.setProperty("--button-click-color", i.value);
        }
    });
}

for (let i of settingsPageCustomizationMiscInputs) {
    i.addEventListener("input", function () {

        let v = Number.parseInt(i.value);

        if (i.id.includes("border")) {
            if (!Number.isNaN(v) && v >= 0) {
                styleRoot.style.setProperty("--corner-rounding", v + "px");
            }
        } else if (i.id.includes("sidebar")) {
            if (!Number.isNaN(v) && v >= 0 && v <= 100) {
                styleRoot.style.setProperty("--sidebar-width", v + "vw");
                styleRoot.style.setProperty("--content-width", (100 - v) + "vw");
            }
        }
    });
}

settingsPageCustomizationSave.addEventListener("click", async function () {
    try {

        let styles = getComputedStyle(styleRoot);

        await fetchApi("updateinfo", {
            method: "PUT",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({
                "token": token,
                "background-color": styles.getPropertyValue("--background-color"),
                "sidebar-color": styles.getPropertyValue("--sidebar-color"),
                "header-color": styles.getPropertyValue("--header-color"),
                "border-color": styles.getPropertyValue("--border-color"),
                "container-color": styles.getPropertyValue("--container-color"),
                "button-hover-color": styles.getPropertyValue("--button-hover-color"),
                "button-click-color": styles.getPropertyValue("--button-click-color"),
                "corner-rounding": styles.getPropertyValue("--corner-rounding"),
                "sidebar-width": styles.getPropertyValue("--sidebar-width"),
                "content-width": styles.getPropertyValue("--content-width")
            })
        });

        alert("Saved changes.");
        window.location.reload();
    } catch (err) {
        alert("An error occurred: " + err.message);
    }
});

errorPageReturn.addEventListener("click", handleReturn);

imageViewer.addEventListener("click", function () {
    imageViewer.style.display = "none";
});

imageViewerAlt.addEventListener("click", function (event) {
    event.stopPropagation();
});

imageViewerImage.addEventListener("click", function (event) {
    event.stopPropagation();
});

window.onpopstate = async function (event) {
    try {
        if (event.state.page == 1) {

            let postsVar = event.state.data?.posts;

            if (!postsVar) {
                postsVar = await getAllPosts();
                showListPage(false, postsVar, previousScroll);
            } else {
                showListPage(false, postsVar, previousScroll, event.state.data.search);
            }

            previousScroll = 0;


        } else if (event.state.page == 2) {
            if (event.state.data?.post) {
                showPostPage(false, event.state.data.post);
            } else {
                showError("No post data was found in history.");
            }
        } else if (event.state.page == 3) {
            if (event.state.data?.post) {
                showEditPage(false, event.state.data.post);
            } else {
                showEditPage(false);
            }
        } else if (event.state.page == 4) {
            showSearchPage(false);
        }
    } catch (err) {
        showError(err);
    }
}

// TODO: Fix the split-second delay between the page loading and things populating
// Note: I'm thinking the way to fix this is to completely change the way the site works, and inject the content HTML into the page on the server side. This is going to be really, really annoying, but it also has other benefits such as making the site work without Javascript.
window.onload = async function () {

    token = getCookie("token");

    let pathnameArray = window.location.pathname.split("/");
    if (pathnameArray.at(-1) == "") {
        pathnameArray.pop();
    }

    try {
        await populateMargins();

        let pathnamePage = pathnameArray[1]?.toLowerCase();

        if (pathnameArray == "") {
            showListPage(true, await getAllPosts());
        } else if (pathnamePage == "post") {
            showPostPage(true, await getPost(pathnameArray[2]));
        } else if (pathnamePage == "edit") {
            let post = new URLSearchParams(document.location.search).get("post");
            showEditPage(true, (post ? await getPost(post) : null));
        } else if (pathnamePage == "search") {

            let params = new URLSearchParams(document.location.search);

            if (!params?.get("query")) {
                showSearchPage(true);
                return;
            }

            let type = params.get("type") || 1;
            let query = params.get("query");
            let startDate = params.get("startDate");
            let endDate = params.get("endDate");

            let searchPosts = await search(type, query, startDate, endDate);

            showListPage(false, searchPosts, 0, true);

            pushHistoryState(`/search?type=${type}&query=${query}${!Number.isNaN(Number.parseFloat(startDate)) ? "&startDate=" + startDate : ""}${!Number.isNaN(Number.parseFloat(endDate)) ? "&endDate=" + endDate : ""}`, 1, { "posts": searchPosts, "search": true });
        } else if (pathnamePage == "settings") {
            settingsPage.style.display = "flex";
            await populateSettingsPage();
        } else if (pathnamePage == "login") {
            await handleLogin();
        } else {
            await show404Page();
        }
    } catch (err) {
        showError(err);
    }
};
