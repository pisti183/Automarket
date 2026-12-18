namespace Domain.Entities
{
    public class UpdateReservationRequest
    {
        public required long BerFoglalasId { get; set; }
        public required DateOnly AtvetelDatuma { get; set; }
        public required DateOnly VisszaadasDatuma { get; set; }
        public required string AtvetHelyszine { get; set; }
    }
}
