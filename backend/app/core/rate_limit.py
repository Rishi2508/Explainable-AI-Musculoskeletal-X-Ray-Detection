from slowapi import Limiter
from slowapi.util import get_remote_address

# In-memory IP-based rate limiter for clinical login endpoints
limiter = Limiter(key_func=get_remote_address)
