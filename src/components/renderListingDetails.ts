import { postBid } from "../hooks/postBid";
import type { Listing } from "../types";
import { isLoggedIn } from "../utils/auth";
import { cleanUpTags } from "../utils/CleanUpTags";
import { startCountdown } from "../utils/timeCountDown";

export function renderListingDetails(listing: Listing) {
  const ping = document.getElementById("ping");
  const countdown = document.getElementById(
    "countdown-timer",
  ) as HTMLSpanElement;
  startCountdown(countdown, listing.endsAt, () => {
    ping?.classList.add("hidden");
    countdown.classList.add("text-red-700");
  });

  const highestBidNumber = document.getElementById(
    "highest-bid",
  ) as HTMLElement;

  if (listing.bids && listing.bids.length > 0) {
    const highest = Math.max(...listing.bids.map((bid) => bid.amount));
    highestBidNumber.textContent = `${highest} $`;
  } else {
    highestBidNumber.textContent = "No bids yet";
  }

  const endsAtEL = document.getElementById("ends-at") as HTMLElement;
  endsAtEL.textContent = new Date(listing.endsAt).toLocaleString();

  const createdAtEL = document.getElementById("created-at") as HTMLElement;
  createdAtEL.textContent = new Date(listing.created).toLocaleString();

  const bidsAmount = document.getElementById("bids-amount") as HTMLElement;
  bidsAmount.textContent = String(listing._count.bids);

  const seller = document.getElementById("seller") as HTMLAnchorElement;
  if (listing.seller?.name) {
    seller.textContent = listing.seller?.name;
    if (isLoggedIn()) {
      seller.classList.add("underline", "underline-offset-4");
      seller.href = `./profilePage.html?name=${listing.seller.name}`;
    }
  }

  const id = document.getElementById("sale-id") as HTMLElement;
  id.textContent = listing.id;

  const description = document.getElementById("description") as HTMLElement;
  description.textContent = listing.description;

  const updated = document.getElementById("updated") as HTMLElement;
  updated.textContent = new Date(listing.updated).toLocaleString();

  const title = document.getElementById("title") as HTMLElement;
  title.textContent = listing.title;

  const contact = document.getElementById("contact") as HTMLElement;
  if (listing.seller?.email) {
    contact.textContent = listing.seller?.email;
  }

  const tagDiv = document.getElementById("tag-div") as HTMLElement;
  if (listing.tags.length) {
    const tags = cleanUpTags(listing.tags);

    tags.forEach((tag) => {
      const pill = document.createElement("span");
      pill.textContent = tag;
      pill.classList.add(
        "border-2",
        "border-primary",
        "rounded-full",
        "py-1",
        "px-3",
        "mx-1",
      );

      tagDiv.append(pill);
    });
  }

  const placeBidForm = document.getElementById(
    "place-bid-form",
  ) as HTMLFormElement;
  if (!isLoggedIn()) {
    placeBidForm.classList.add("hidden");
  }
  const now = new Date();
  const ends = new Date(listing.endsAt);
  const errorInfoP = document.getElementById(
    "bid-info",
  ) as HTMLParagraphElement;

  if (now > ends) {
    const bidBtn = document.getElementById("submit-bid") as HTMLButtonElement;
    bidBtn.disabled = true;
    bidBtn.classList.add("active:not-translate-y-1", "bg-gray-400");
    bidBtn.classList.remove("active:not-translate-y-1");
    errorInfoP.textContent = "Auction has ended, you cant bid on this listing";
    placeBidForm.append(errorInfoP);
  }

  placeBidForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const target = e.currentTarget as HTMLFormElement;
    const formData = new FormData(target);
    const data = Object.fromEntries(formData) as unknown as { bid: string };

    const bidInNumber = Number(data.bid);

    if (bidInNumber === 0) return;

    const result = await postBid(bidInNumber, listing.id);

    if (result.ok) {
      window.location.reload();
    } else {
      errorInfoP.textContent = "";
      errorInfoP.append(result.error.message);
      placeBidForm.append(errorInfoP);
    }
  });
}
