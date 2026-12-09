import { createListing } from "../components/createListing.ts";
import { addPagination, resetPagination } from "../components/pagination.ts";
import {
  getAllPaginatedListings,
  type PaginatedListingsResponse,
} from "../hooks/getPaginatedAllListings.ts";
import { getSearchResult } from "../hooks/getSearchResult.ts";
import type { Listing } from "../types.ts";
// Accessibility checked
const currentPage = 1;
const POSTS_PER_PAGE = 30;

type SortMode = "all" | "active";
let searchTimer: number | undefined;
let sortMode: SortMode = "all";
let tagFilter = "";
const sortSelect = document.getElementById("sort-select") as HTMLSelectElement;

const listStatus = document.getElementById(
  "list-status",
) as HTMLParagraphElement;
function announceCount(count: number): void {
  listStatus.textContent =
    count === 0 ? "No lists found" : `Showing ${count} listings`;
}

const tagOptions = document.getElementById(
  "tag-options",
) as HTMLDataListElement;
const knownTags = new Set<string>();

function addKnownTags(listings: Listing[]): void {
  listings.forEach((listing) => {
    listing.tags?.forEach((tag) => knownTags.add(tag));
  });

  const options = [...knownTags]
    .sort((a, b) => a.localeCompare(b, "nb-NO"))
    .map((tag) => {
      const option = document.createElement("option");
      option.value = tag;
      return option;
    });
  tagOptions.replaceChildren(...options);
}

const cardsParentDiv = document.getElementById(
  "cards-parent",
) as HTMLUListElement;

async function applyFilter(): Promise<void> {
  const response = await fetchData(1, POSTS_PER_PAGE);
  if (!response) return;
  renderCards(response.data);
  resetPagination(response.meta);
}

async function fetchData(
  currentPage: number,
  postsPerPage: number,
): Promise<PaginatedListingsResponse | void> {
  const result = await getAllPaginatedListings(currentPage, postsPerPage, {
    active: sortMode === "active",
    tag: tagFilter || undefined,
  });
  if (result.ok) {
    return result.value;
  } else {
    listStatus.textContent = "Could not load listings. Please try again";
  }
}

let stopFunctions: (() => void)[] = [];

function renderCards(listings: Listing[]): void {
  stopFunctions.forEach((stop) => stop());
  stopFunctions = [];

  addKnownTags(listings);
  cardsParentDiv.replaceChildren();
  announceCount(listings.length);

  listings.forEach((listing) => {
    const stop = createListing(listing, cardsParentDiv);
    stopFunctions.push(stop);
  });
}

sortSelect.addEventListener("change", () => {
  sortMode = sortSelect.value as SortMode;
  void applyFilter();
});

await applyFilter();
addPagination(fetchData, renderCards, currentPage, POSTS_PER_PAGE);

const tagForm = document.getElementById("tag-form") as HTMLFormElement;
const tagInput = document.getElementById("tag-input") as HTMLInputElement;
const tagClear = document.getElementById("tag-clear") as HTMLButtonElement;

tagForm.addEventListener("submit", (e) => {
  e.preventDefault();
  tagFilter = tagInput.value.trim();
  applyFilter();
});

tagClear.addEventListener("click", () => {
  tagInput.value = "";
  tagFilter = "";
  applyFilter();
});

const postSearchField = document.getElementById(
  "post-search-field",
) as HTMLInputElement;

const searchErrorDiv = document.getElementById(
  "search-error-div",
) as HTMLDivElement;
let lastestSearchId = 0;

async function runSearch(): Promise<void> {
  const query = postSearchField.value.trim();
  const searchId = ++lastestSearchId;

  if (query === "") {
    searchErrorDiv.textContent = "";
    await applyFilter();
    return;
  }
  const resultSearch = await getSearchResult(query);
  if (searchId !== lastestSearchId) return;

  if (!resultSearch.ok) {
    searchErrorDiv.textContent = resultSearch.error.message;
    return;
  }
  searchErrorDiv.textContent = "";
  renderCards(resultSearch.value.data);
}

postSearchField.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = window.setTimeout(runSearch, 300);
});
