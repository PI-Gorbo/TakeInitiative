// Saving a combatant (18d.5), shared by the sheet and the lobby's initiative boxes. Each
// change lands in the cache first, so a second tap builds on the first. The PUTs go one
// at a time per combat, in order, and only the last response is written back, so an
// earlier one never undoes a later change on screen.

import { useQueryClient } from "@tanstack/vue-query";
import { toast } from "vue-sonner";
import type { Combat, Combatant } from "~/utils/api/types";
import { apiErrorMessage } from "~/utils/apiErrorParser";
import {
    combatantEdit,
    withCombatantEdit,
    type CombatantEdit,
} from "~/utils/combat";
import {
    applyCombatResponse,
    getCombatQueryKey,
} from "~/utils/queries/combats";

const pipelines = new Map<string, { queue: Promise<void>; inFlight: number }>();

export function useCombatantSave() {
    const queryClient = useQueryClient();
    const api = useApi();

    return function save(
        campaignId: string,
        combatId: string,
        c: Combatant,
        change: (edit: CombatantEdit) => CombatantEdit
    ) {
        const next = change(combatantEdit(c));
        const key = getCombatQueryKey(campaignId, combatId);
        queryClient.setQueryData<Combat>(
            key,
            (old) => old && withCombatantEdit(old, c.id, next)
        );
        const pipeline = pipelines.get(combatId) ?? {
            queue: Promise.resolve(),
            inFlight: 0,
        };
        pipelines.set(combatId, pipeline);
        pipeline.inFlight++;
        pipeline.queue = pipeline.queue.then(async () => {
            try {
                const response = await api.combat.putCombatant({
                    campaignId,
                    combatId,
                    combatantId: c.id,
                    ...next,
                });
                if (pipeline.inFlight === 1)
                    applyCombatResponse(queryClient, campaignId, response);
            } catch (err) {
                toast.error(apiErrorMessage(err, `Could not save ${c.name}.`));
                void queryClient.invalidateQueries({ queryKey: key });
            } finally {
                // Drained: drop it, so the map holds only combats with saves in flight.
                if (--pipeline.inFlight === 0) pipelines.delete(combatId);
            }
        });
    };
}
