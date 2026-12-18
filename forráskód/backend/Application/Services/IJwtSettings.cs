using System;
using System.Collections.Generic;
using System.Text;

namespace Application.Services
{
    public interface IJwtSettings
    {
        public string Secret { get; }
        public string Issuer { get; }
        public string Audience { get; }
    }
}
