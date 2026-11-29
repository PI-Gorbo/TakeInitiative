using System.Text.Json.Serialization;

namespace TakeInitiative.Api.Features.Combats;

/// <summary>
/// Where a combat is (design §8). A <c>Draft</c> is prep and DM-only; a DM opens it, and an
/// <c>Open</c> combat is a lobby players see, with no turn; the first roll makes it <c>Active</c>
/// (18b); a DM finishes it, and a <c>Finished</c> combat is read-only. Stored as a string.
/// </summary>
[JsonConverter(typeof(JsonStringEnumConverter<CombatStatus>))]
public enum CombatStatus
{
    Draft,
    Open,
    Active,
    Finished,
}
