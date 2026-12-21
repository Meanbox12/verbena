// TODO: Add an alert that covers the page if browser does not support JS

const searchPage = document.getElementById("search-page");
const searchPageJavascript = document.getElementById("search-page-javascript");
const searchPageInput = document.getElementById("search-page-input");
const searchPageInputClear = document.getElementById("search-page-input-clear");
const searchPageTypeSelect = document.getElementById("search-page-type-select");
const searchPageStartSelect = document.getElementById("search-page-start-select");
const searchPageStartClear = document.getElementById("search-page-start-clear");
const searchPageEndSelect = document.getElementById("search-page-end-select");
const searchPageEndClear = document.getElementById("search-page-end-clear");
const searchPageSubmit = document.getElementById("search-page-submit");
const searchPageResponse = document.getElementById("search-page-response");


// TODO: This probably needs to be moved to the server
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
            window.location.href = `/search?type=${type}&query=${query}${!Number.isNaN(startDate) ? "&startDate=" + startDate : ""}${!Number.isNaN(endDate) ? "&endDate=" + endDate : ""}`;
        }
    } catch (err) {
        console.error(err);
        searchPage.innerText = "Error: " + err;
    }

});

window.addEventListener("DOMContentLoaded", function() {
    searchPageJavascript.style.display = "none";
    searchPage.style.display = "block";
});