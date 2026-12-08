import { get } from "../api/apiClient";
import type { Listing } from "../types";
import type { Result } from "../utils/result";

type SearchResponse = {
  data: Listing[];
  meta: object;
};

export async function getSearchResult(
  query: string,
): Promise<Result<SearchResponse, Error>> {
  try {
    const response = await get<SearchResponse>(
      `/auction/listings/search?page=1&limit=12&q=${encodeURIComponent(query)}`,
    );

    if (!response) {
      return {
        ok: false,
        error: new Error("No response was recieved"),
      };
    }

    return { ok: true, value: response };
  } catch (error: unknown) {
    return {
      ok: false,
      error: error as Error,
    };
  }
}
