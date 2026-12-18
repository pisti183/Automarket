namespace Domain.Entities
{
    public class NewReservationRequest
    {
        public required long BerAutoId { get; set; }
        public required string TeljesNev { get; set; }
        public required string Email { get; set; }
        public required DateOnly AtvetelDatuma { get; set; }
        public required DateOnly VisszaadasDatuma { get; set; }
        public string AtvetelHelyszine { get; set; } = "1134 Budapest, Autó utca 12.";
    }
}
