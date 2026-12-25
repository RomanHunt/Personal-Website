using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using RomanHuntWebsite.Server.Data.Models;
using System.Collections.Generic;
using System.Reflection.Emit;

namespace RomanHuntWebsite.Server.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<ProjectItem> ProjectItems { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<PasswordResetToken> PasswordResetTokens { get; set; }
        public DbSet<Chat> Chats { get; set; }
        public DbSet<ChatFolder> ChatFolders { get; set; }
        public DbSet<ChatFolderPermission> ChatFolderPermissions { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }
        public DbSet<ChatPermission> ChatPermissions { get; set; }
        public DbSet<TabletopPower> TabletopPowers { get; set; }
        public DbSet<TabletopFaction> TabletopFactions { get; set; }
        public DbSet<TabletopCharacter> TabletopCharacters { get; set; }
        public DbSet<TabletopCharacterPower> TabletopCharacterPowers { get; set; }
        public DbSet<TabletopCharacterFaction> TabletopCharacterFactions { get; set; }
        public DbSet<TabletopSkill> TabletopSkills { get; set; }
        public DbSet<TabletopCharacterSkill> TabletopCharacterSkills { get; set; }
        public DbSet<TabletopCharacterImage> TabletopCharacterImages { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Optional: You can explicitly configure default values here if needed
            modelBuilder.Entity<ProjectItem>()
                .Property(p => p.CreatedAt)
                .HasDefaultValueSql("(CURRENT_TIMESTAMP(6))");

            modelBuilder.Entity<PasswordResetToken>()
                .HasOne(t => t.User)
                .WithMany(u => u.PasswordResetTokens)
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TabletopPower>()
                .HasOne(t => t.User)
                .WithMany(u => u.TabletopPowers)
                .HasForeignKey(t => t.CreatedBy)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TabletopFaction>()
                .HasOne(t => t.User)
                .WithMany(u => u.TabletopFactions)
                .HasForeignKey(t => t.CreatedBy)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TabletopSkill>()
                .HasOne(t => t.User)
                .WithMany(u => u.TabletopSkills)
                .HasForeignKey(t => t.CreatedBy)
                .OnDelete(DeleteBehavior.Cascade);


            modelBuilder.Entity<TabletopCharacter>()
                .HasOne(t => t.UserCreatedBy)
                .WithMany(u => u.TabletopCharacterCreates)
                .HasForeignKey(t => t.CreatedBy)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TabletopCharacter>()
                .HasOne(t => t.UserPlayer)
                .WithMany(u => u.TabletopCharacterPlayers)
                .HasForeignKey(t => t.PlayerId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<TabletopCharacter>()
                .HasOne(t => t.UserUpdatedBy)
                .WithMany(u => u.TabletopCharacterUpdates)
                .HasForeignKey(t => t.UpdatedBy)
                .OnDelete(DeleteBehavior.Cascade);

            // Converter to ensure DateTime is always treated as UTC when read from DB
            var utcConverter = new ValueConverter<DateTime, DateTime>(
                v => v,
                v => DateTime.SpecifyKind(v, DateTimeKind.Utc));

            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                foreach (var property in entityType.GetProperties())
                {
                    if (property.ClrType == typeof(DateTime) || property.ClrType == typeof(DateTime?))
                    {
                        property.SetValueConverter(utcConverter);
                    }
                }
            }


        }
    }
}
