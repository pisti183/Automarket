namespace Domain.Entities
{
    public class Filter
    {
        private int minAr;
        private int maxAr;

        public string? Marka { get; set; } = null;
        public string? Tipus { get; set; } = null;
        public string? Uzemanyag { get; set; } = null;
        public int MinAr
        {
            get { return minAr; }
            set
            {
                if (value < 0) { minAr = 0; }
                else { minAr = value; }
            }
        }
        public int MaxAr
        {
            get { return maxAr; }
            set
            {
                if (value < 0) { maxAr = 0; }
                else if (value < minAr) { maxAr = minAr; }
                else { maxAr = value; }
            }
        }

        public string? GyartasiEv { get; set; } = null;
    }
}
