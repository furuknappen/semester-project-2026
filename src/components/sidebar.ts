import type { LoginResponse } from "../api/authService";
import { getAllBidsByProfile } from "../hooks/getAllBidsByProfile";
import { getOneProfile } from "../hooks/getOneProfile";
import type { Profile } from "../types";
import { isLoggedIn } from "../utils/auth";
import { localStorageUtil, NO_IMAGE_URL } from "../utils/storageUtils";
import { startCountdown } from "../utils/timeCountDown";

const toggleSidebarBtn = document.getElementById(
  "sidebar-toggle",
) as HTMLButtonElement;
const sidebarRoot = document.getElementById("sidebar-root") as HTMLElement;

if (
  toggleSidebarBtn instanceof HTMLButtonElement &&
  sidebarRoot instanceof HTMLElement
) {
  if (!isLoggedIn()) sidebarRoot.hidden = true;

  const setOpen = (open: boolean, { returnFocus = true } = {}): void => {
    sidebarRoot.dataset.open = String(open);
    toggleSidebarBtn.setAttribute("aria-expanded", String(open));
    setBackGroundInsert(open);

    if (open) {
      sidebarRoot.querySelector<HTMLElement>("button, a, [tabindex]")?.focus();
    } else if (returnFocus) {
      toggleSidebarBtn.focus();
    }
  };
  toggleSidebarBtn.addEventListener("click", () => {
    setOpen(toggleSidebarBtn.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("keydown", (event) => {
    const isOpen = toggleSidebarBtn.getAttribute("aria-expanded") === "true";
    if (event.key === "Escape" && isOpen) {
      setOpen(false);
    }
  });

  const setBackGroundInsert = (open: boolean): void => {
    const isSmallScreen = window.matchMedia("(max-width: 63.99rem)").matches;
    const shouldBlock = open && isSmallScreen;

    const keep = new Set<Element>();
    for (const start of [sidebarRoot, toggleSidebarBtn]) {
      let el: Element | null = start;
      while (el) {
        keep.add(el);
        el = el.parentElement;
      }
    }
    keep.forEach((node) => {
      for (const child of Array.from(node.children)) {
        const isPartOfSidebar =
          sidebarRoot.contains(child) || toggleSidebarBtn.contains(child);
        if (!keep.has(child) && !isPartOfSidebar) {
          child.toggleAttribute("inert", shouldBlock);
        }
      }
    });
  };

  document.addEventListener(
    "click",
    (event) => {
      const isOpen = toggleSidebarBtn.getAttribute("aria-expanded") === "true";
      const isSmallScreen = window.matchMedia("(max-width: 63.99rem)").matches;
      const target = event.target;
      if (
        isOpen &&
        isSmallScreen &&
        target instanceof Node &&
        !toggleSidebarBtn.contains(target) &&
        !sidebarRoot.contains(target)
      ) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false, { returnFocus: false });
      }
    },
    true,
  );

  window.matchMedia("(min-width: 64rem)").addEventListener("change", (e) => {
    if (e.matches) setBackGroundInsert(false);
  });

  renderSidebar(sidebarRoot);
}

async function renderSidebar(sidebarRoot: HTMLElement): Promise<void> {
  const user: LoginResponse | null = localStorageUtil.load("user");
  if (user === null) return;
  const result = await getOneProfile(user.data.name);

  if (result.ok) {
    const profile = result.value.data;
    const populatedBalance = populateBalance(profile);
    const populatedListDiv = await populateList(profile.name);

    sidebarRoot.append(populatedBalance, populatedListDiv);
  } else {
    const errorP = document.createElement("p");
    errorP.textContent =
      "could not load your account, please refresh the page.";
    sidebarRoot.append(errorP);
  }
}

export function populateBalance(user: Profile): HTMLElement {
  const balanceHeading = document.createElement("h2");
  balanceHeading.id = "balance-heading";
  balanceHeading.textContent = "Your credit balance";
  balanceHeading.classList.add("sub-heading");

  const creditBalance = document.createElement("p");
  creditBalance.textContent = user.credits + " $";
  creditBalance.classList.add("text-3xl", "font-bold", "text-center", "mt-4");

  const balanceSection = document.createElement("section");
  balanceSection.setAttribute("aria-labelledby", "balance-heading");
  balanceSection.classList.add(
    "content-container",
    "divide-y",
    "divide-line-light",
    "p-4",
  );

  balanceSection.append(balanceHeading, creditBalance);
  return balanceSection;
}

async function populateList(userName: string): Promise<HTMLDivElement> {
  const sidebarListDiv = document.createElement("div");
  sidebarListDiv.classList.add(
    "content-container",
    "divide-y",
    "divide-line-light",
    "p-4",
    "mb-4",
  );

  const listHeading = document.createElement("h2");
  listHeading.id = "list-heading";
  listHeading.textContent = "Listings you have bid on";
  listHeading.classList.add("sub-heading");

  sidebarListDiv.append(listHeading);
  const result = await getAllBidsByProfile(userName);
  if (result.ok) {
    if (result.value.data.length === 0) {
      const errorP = document.createElement("p");
      errorP.textContent = "No listings yet";
      sidebarListDiv.append(errorP);
    }

    const ul = document.createElement("ul");
    ul.classList.add("divide-y", "divide-line-light");

    const bids = result.value.data;
    const listings = bids
      .map((bid) => bid.listing)
      .filter((listing) => !!listing);
    const uniqueListings = new Set(listings.map((listing) => listing.id));

    uniqueListings.forEach((listingId) => {
      const listing = listings.find((listing) => listing.id === listingId);
      if (!listing) return;
      const listElement = document.createElement("li");
      const listRow = document.createElement("a");
      listRow.href = `${import.meta.env.BASE_URL}pages/listingDetailsPage.html?id=${listing.id}`;
      listRow.classList.add("flex", "items-center", "justify-between", "my-1");

      const imageDiv = document.createElement("div");
      imageDiv.classList.add("w-24", "h-full");
      const image = document.createElement("img");
      image.classList.add("object-cover", "aspect-9/6", "w-full", "rounded-md");

      image.src = listing.media[0]?.url ?? NO_IMAGE_URL;
      image.alt = "";
      image.onerror = () => {
        image.src = NO_IMAGE_URL;
        image.onerror = null;
      };

      imageDiv.append(image);
      const title = document.createElement("span");
      title.classList.add("line-clamp-2", "break-words");
      title.textContent = listing.title;

      const timeLeft = document.createElement("span");
      timeLeft.classList.add("font-semibold");
      startCountdown(timeLeft, listing.endsAt);
      const textSection = document.createElement("div");
      textSection.classList.add("justify-self-start", "w-full", "pl-2");
      textSection.append(title, timeLeft);
      listRow.append(imageDiv, textSection);
      listElement.append(listRow);

      ul.append(listElement);
    });
    sidebarListDiv.append(ul);
    return sidebarListDiv;
  } else {
    const errorP = document.createElement("p");
    errorP.textContent = "Could not fetch listings";
    sidebarListDiv.append(errorP);
    return sidebarListDiv;
  }
}
