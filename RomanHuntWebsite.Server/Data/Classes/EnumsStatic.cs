using HandlebarsDotNet.MemberAccessors.EnumerableAccessors;
using Microsoft.EntityFrameworkCore.Diagnostics;
using TypeGen.Core.TypeAnnotations;

namespace RomanHuntWebsite.Server.EnumsStatic
{
    [ExportTsEnum]
    public enum TabletopCharacterSkillLevel
    {
      General = 0,
      Specialization,
      Expertise,
      Method
    }

    [ExportTsEnum]
    public enum TabletopCharacterEffectDurationUnit
    {
        Round = 0,
        Hour,
        Day,
        Session
    }

    [ExportTsEnum]
    public enum TabletopCharacterCategory
    {
        Physical = 0,
        Mental,
        Social
    }

    [ExportTsEnum]
    public enum TabletopCharacterPowerSource
    {
        Mundane,
        Other,
        Amber,
        Amethyst,
        Andarra,
        Diamond,
        Emerald,
        Ruby,
        Sapphire,
        Arcane,
        Spirit,
        Thelemics,
        Therianthropy,
        Vampirism
    }

    [ExportTsEnum]
    public enum TabletopCharacterTemplate
    {
        Amber,
        AmberPure,
        Amethyst,
        AmethystPure,
        Andarra,
        AndarraPure,
        Diamond,
        DiamondPure,
        Emerald,
        EmeraldPure,
        Ruby,
        RubyPure,
        Sapphire,
        Arcanist,
        Psychic,
        Thelemar,
        Therianthrope,
        Vampire
    }

}

