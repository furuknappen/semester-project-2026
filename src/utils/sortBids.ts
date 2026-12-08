import type { Bid } from "../types";

export function sortBids(bids: Bid[], key: "amount"): Bid[] {
  const sortedBids = [...bids];

  sortedBids.sort((a, b) => b[key] - a[key]);

  return sortedBids;
}
