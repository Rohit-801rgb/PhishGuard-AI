
TRUSTED_DOMAINS = {
    "google.com",
    "github.com",
    "microsoft.com",
    "wikipedia.org",
    "amazon.com",
    "youtube.com",
    "apple.com",
    "linkedin.com",
    "openai.com",
    "example.com",
}


def is_trusted_domain(hostname):
    hostname = hostname.lower().strip(".")

    for domain in TRUSTED_DOMAINS:
        if hostname == domain or hostname.endswith("." + domain):
            return True

    return False


def is_brand_impersonation(hostname):
    hostname = hostname.lower().strip(".")
    hostname_parts = hostname.split(".")

    for domain in TRUSTED_DOMAINS:
        domain_parts = domain.split(".")
        size = len(domain_parts)

        for i in range(len(hostname_parts) - size + 1):
            if hostname_parts[i:i + size] == domain_parts:
                if i + size != len(hostname_parts):
                    return True

    return False
