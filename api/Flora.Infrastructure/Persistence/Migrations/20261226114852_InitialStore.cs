using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Flora.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialStore : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "StoreSchema",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false),
                    Revision = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StoreSchema", x => x.Id);
                    table.CheckConstraint("CK_StoreSchema_Revision", "Id = 1 AND Revision >= 1");
                });

            migrationBuilder.InsertData(
                table: "StoreSchema",
                columns: new[] { "Id", "Revision" },
                values: new object[] { 1, 1 });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "StoreSchema");
        }
    }
}