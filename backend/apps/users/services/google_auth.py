import json
import logging
import urllib.error
import urllib.parse
import urllib.request

from django.conf import settings

logger = logging.getLogger(__name__)

GOOGLE_TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo'
GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo'


class GoogleTokenVerificationError(Exception):
    pass


def verify_google_access_token(access_token):
    client_id = getattr(settings, 'GOOGLE_CLIENT_ID', '').strip()
    if not client_id:
        raise GoogleTokenVerificationError('Google sign-in is not configured on the server.')

    query = urllib.parse.urlencode({'access_token': access_token})
    url = f'{GOOGLE_TOKENINFO_URL}?{query}'

    try:
        with urllib.request.urlopen(url, timeout=10) as response:
            token_data = json.loads(response.read().decode())
    except urllib.error.HTTPError as exc:
        raise GoogleTokenVerificationError('Invalid or expired Google access token.') from exc
    except urllib.error.URLError as exc:
        raise GoogleTokenVerificationError('Unable to verify Google access token.') from exc

    if token_data.get('error'):
        raise GoogleTokenVerificationError('Invalid or expired Google access token.')

    if token_data.get('aud') != client_id:
        raise GoogleTokenVerificationError('Google access token audience mismatch.')

    if token_data.get('email_verified') not in (True, 'true'):
        raise GoogleTokenVerificationError('Google account email is not verified.')

    email = token_data.get('email')
    if not email:
        raise GoogleTokenVerificationError('Google account does not provide an email address.')

    profile = {
        'email': email,
        'google_id': token_data.get('sub', ''),
        'name': '',
        'picture': '',
        'profile_error': '',
    }

    try:
        request = urllib.request.Request(
            GOOGLE_USERINFO_URL,
            headers={'Authorization': f'Bearer {access_token}'},
        )
        with urllib.request.urlopen(request, timeout=10) as response:
            userinfo = json.loads(response.read().decode())
        profile['name'] = userinfo.get('name', '')
        profile['picture'] = userinfo.get('picture', '')
    except (urllib.error.HTTPError, urllib.error.URLError) as exc:
        logger.warning("Google userinfo fetch failed for %s: %s", email, exc)
        profile['profile_error'] = 'fetch_failed'

    return profile
