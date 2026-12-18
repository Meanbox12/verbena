const postPageContent = document.getElementById("post-page-content");
const postPageLike = document.getElementById("post-page-like");
const postPageLikeText = document.getElementById("post-page-like-text");
const postPageId = document.getElementById("post-page-id");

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

window.addEventListener("DOMContentLoaded", function () {
    let postImages = postPageContent.getElementsByTagName("img");

    for (let img of postImages) {

        img.addEventListener("click", function () {
            showImageViewer(img);
        });

        img.style.cursor = "pointer";
        img.setAttribute("title", img.getAttribute("alt"));
    }

    postPageLike.addEventListener("click", async function() {
        await likePost(postPageId.innerText, postPageLikeText);
    });
});