namespace Flora.Infrastructure.Persistence;

internal sealed class StoreSchema
{
    private StoreSchema(int id, int revision)
    {
        Id = id;
        Revision = revision;
    }

    public int Id { get; private set; }
    public int Revision { get; private set; }

    public static StoreSchema Create()
    {
        return new StoreSchema(id: 1, revision: 1);
    }
}