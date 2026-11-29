namespace TakeInitiative.Api.Features.Combats;

/// <summary>
/// A DM opens a <c>Draft</c>: it becomes <c>Open</c>, seen by players, in <see cref="SessionId"/>
/// (the current session when opened), in round 0 with no turn until the first roll.
/// </summary>
public sealed record CombatOpened(Actor Actor, Guid? SessionId) : IActorEvent;
