const editPage = document.getElementById("edit-page");
const editPageJavascript = document.getElementById("edit-page-javascript");

const editPageInputs = document.getElementById("edit-page-inputs");
const editPageInputsOpen = document.getElementById("edit-page-inputs-open");
const editPageTitle = document.getElementById("edit-page-title");
const editPageReturn = document.getElementById("edit-page-return");
const editPagePostReturn = document.getElementById("edit-page-post-return");
const editPagePostReturnLink = document.getElementById("edit-page-post-return-link");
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

let token;

// TODO: Have a way to get this value from the server
let faithfulMarkdown = false;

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

// TODO: Initial population can happen server-side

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
        editPagePostReturnLink.href = "/post/" + post.id;
        editPageTitleInput.style.cursor = "text";
    }
    editPageTitleInput.value = post.title;
    editPageContentInput.value = post.content;
    editPagePreviewTitle.innerText = post.title;
    editPagePreviewContainer.innerHTML = parseMarkdown(post.content);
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

editPageInputsOpen.addEventListener("click", function () {
    toggleEditPageModal(1);
});

editPagePreviewOpen.addEventListener("click", function () {
    toggleEditPageModal(2);
})

editPageUploadOpen.addEventListener("click", function () {
    toggleEditPageModal(3);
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
            
            populateEditPage(loadedPost);
            window.history.replaceState("", "", "/edit?post=" + loadedPost.id);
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


window.addEventListener("DOMContentLoaded", async function () {
    editPageJavascript.className = "hidden";
    editPage.className = "page";

    token = getCookie("token");

    let post = new URLSearchParams(document.location.search).get("post");

    if (post) {
        populateEditPage(await getPost(post));
    }
});