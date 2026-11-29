using FastEndpoints;
using Marten;
using Microsoft.AspNetCore.SignalR;
using TakeInitiative.Utilities.Extensions;

namespace TakeInitiative.Api.Features.Combats;

public record PostCombatOpenRequest
{
    public Guid CampaignId { get; init; }
    public Guid CombatId { get; init; }
}

/// <summary>
/// A DM opens a Draft with one <see cref="CombatOpened"/>: it moves to the current session and
/// players see it, so they can add their characters and type their initiative before the roll.
/// It has no turn and stays in round 0. Only a Draft opens (409 otherwise); players get 404 for a
/// Draft, as for every Draft write.
/// </summary>
public class PostCombatOpen(IDocumentSession session, IHubContext<CampaignHub> hub) : Endpoint<PostCombatOpenRequest, CombatResponse>
{
    public override void Configure()
    {
        Post("/api/campaigns/{CampaignId}/combats/{CombatId}/open");
    }

    public override async Task HandleAsync(PostCombatOpenRequest req, CancellationToken ct)
    {
        var userId = this.GetUserIdOrThrowUnauthorized();
        var (campaign, member) = await this.RequireMember(session, req.CampaignId, userId, ct);
        var current = await session.CurrentSession(req.CampaignId, ct);

        await this.Write(session, hub, campaign, req.CombatId, member, combat =>
        {
            this.RequireDm(member, "Only a DM can open a combat.");
            // Write has already answered a Finished one with its own 409.
            if (combat.Status != CombatStatus.Draft)
            {
                ThrowError(combat.Status == CombatStatus.Open ? "This combat is already open." : "This combat has already started.",
                    StatusCodes.Status409Conflict);
            }
            return [new CombatOpened(Actor.Member(member.MemberId), current?.Id)];
        }, ct);
    }
}
