import type { AxiosInstance } from "axios";
import type { ApiPathParams, ApiResponse } from "../types";

// Post Combat Open (SAM-36): a DM opens a Draft, so players see it and type their
// initiative before the DM rolls.
export type PostCombatOpenRequest = ApiPathParams<"PostCombatOpen">;
export type PostCombatOpenResponse = ApiResponse<"PostCombatOpen">;
export function postCombatOpenRequest(axios: AxiosInstance) {
    return async function ({
        campaignId,
        combatId,
    }: PostCombatOpenRequest): Promise<PostCombatOpenResponse> {
        // An empty JSON object: FastEndpoints binds a request with no fields from it.
        const response = await axios.post<PostCombatOpenResponse>(
            `/api/campaigns/${encodeURIComponent(campaignId)}/combats/${encodeURIComponent(combatId)}/open`,
            {}
        );
        return response.data;
    };
}
