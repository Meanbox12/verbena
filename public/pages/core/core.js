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

window.addEventListener("DOMContentLoaded", function() {
    sidebarJavascriptNotice.style.display = "none";
});
