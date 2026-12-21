
from urllib.parse import urlsplit
import tldextract
import ipaddress
import re

extract_domain = tldextract.TLDExtract(suffix_list_urls=())

def extract_features(url):
    url = url.strip()

    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    parsed = urlsplit(url)
    hostname = parsed.hostname

    if not hostname:
        raise ValueError("Invalid URL: domain not found")

    domain_info = extract_domain(hostname)

    try:
        ipaddress.ip_address(hostname)
        is_ip = 1
    except ValueError:
        is_ip = 0

    letters = sum(c.isalpha() for c in url)
    digits = sum(c.isdigit() for c in url)

    encoded_chars = re.findall(r"%[0-9a-fA-F]{2}", url)

    special_chars = sum(
        c in ";,:@!$'()*+[]{}|\\^~"
        for c in url
    )

    features = {
        "URLLength": len(url),
        "DomainLength": len(hostname),
        "IsDomainIP": is_ip,
        "TLDLength": len(domain_info.suffix.split(".")[-1]) if domain_info.suffix else 0,
        "NoOfSubDomain": len(domain_info.subdomain.split(".")) if domain_info.subdomain else 0,
        "HasObfuscation": int(bool(encoded_chars)),
        "NoOfObfuscatedChar": len(encoded_chars),
        "ObfuscationRatio": len(encoded_chars) / len(url),
        "NoOfLettersInURL": letters,
        "LetterRatioInURL": letters / len(url),
        "NoOfDegitsInURL": digits,
        "DegitRatioInURL": digits / len(url),
        "NoOfEqualsInURL": url.count("="),
        "NoOfQMarkInURL": url.count("?"),
        "NoOfAmpersandInURL": url.count("&"),
        "NoOfOtherSpecialCharsInURL": special_chars,
        "SpacialCharRatioInURL": special_chars / len(url),
        "IsHTTPS": int(parsed.scheme == "https"),
        "TLD": domain_info.suffix.split(".")[-1] if domain_info.suffix else "unknown"
    }

    return features
