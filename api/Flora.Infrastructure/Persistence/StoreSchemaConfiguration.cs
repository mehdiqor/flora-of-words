using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Flora.Infrastructure.Persistence;

internal sealed class StoreSchemaConfiguration : IEntityTypeConfiguration<StoreSchema>
{
    public void Configure(EntityTypeBuilder<StoreSchema> builder)
    {
        builder.ToTable("StoreSchema", table => table.HasCheckConstraint(
            "CK_StoreSchema_Revision", "Id = 1 AND Revision >= 1"));
        builder.HasKey(schema => schema.Id);
        builder.Property(schema => schema.Id).ValueGeneratedNever();
        builder.Property(schema => schema.Revision).IsConcurrencyToken();
        builder.HasData(StoreSchema.Create());
    }
}