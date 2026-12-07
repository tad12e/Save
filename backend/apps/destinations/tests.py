from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch

from apps.destinations.models import Destination
from apps.destinations.adapters.spotify import SpotifyAdapter
from apps.destinations.services import get_user_destination, export_clip_to_destination
from apps.clips.models import Clip

User = get_user_model()


class SpotifyAdapterTestCase(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='musiclover@save.app',
            name='Music Fan',
            password='securepassword123'
        )
        self.spotify_dest = Destination.objects.create(
            user=self.user,
            provider='spotify',
            name='Spotify Music',
            is_active=True,
            config={
                'target_resource_name': 'Playlist: Clipper Tracks (Default)',
                'access_type': 'full',
            }
        )
        self.adapter = SpotifyAdapter()

    def test_extract_spotify_track_info_from_url(self):
        clip = Clip(
            user=self.user,
            url='https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT?si=12345',
            title='Never Gonna Give You Up',
        )
        track_id, track_uri, query = SpotifyAdapter.extract_spotify_track_info(clip)
        self.assertEqual(track_id, '4cOdK2wGLETKBW3PvgPWqT')
        self.assertEqual(track_uri, 'spotify:track:4cOdK2wGLETKBW3PvgPWqT')
        self.assertEqual(query, '')

    def test_extract_spotify_track_info_from_uri(self):
        clip = Clip(
            user=self.user,
            url='https://example.com/song',
            music_embed_url='spotify:track:7qiZfU4dY1lWllzX7mPBI3',
            title='Shape of You',
        )
        track_id, track_uri, query = SpotifyAdapter.extract_spotify_track_info(clip)
        self.assertEqual(track_id, '7qiZfU4dY1lWllzX7mPBI3')
        self.assertEqual(track_uri, 'spotify:track:7qiZfU4dY1lWllzX7mPBI3')

    def test_extract_spotify_track_info_fallback_query(self):
        clip = Clip(
            user=self.user,
            url='https://youtube.com/watch?v=dQw4w9WgXcQ',
            title='Rick Astley - Never Gonna Give You Up (Official Music Video)',
        )
        track_id, track_uri, query = SpotifyAdapter.extract_spotify_track_info(clip)
        self.assertIsNone(track_id)
        self.assertIsNone(track_uri)
        self.assertIn('Rick Astley', query)

    def test_spotify_operations_without_token_do_not_return_demo_data(self):
        with patch.object(self.adapter, '_get_valid_token', return_value=None):
            self.assertEqual(self.adapter.get_user_playlists(self.spotify_dest), [])
            self.assertIsNone(self.adapter.create_playlist(self.spotify_dest, 'Late Night Synthwave'))
            self.assertEqual(self.adapter.search_tracks(self.spotify_dest, 'Blinding Lights', limit=3), [])
            self.assertFalse(self.adapter.add_track_to_playlist(
                self.spotify_dest, 'playlist-id', 'spotify:track:track-id'
            ))
            self.assertFalse(self.adapter.save_track_to_library(self.spotify_dest, 'track-id'))

    def test_export_clip_without_spotify_token_fails(self):
        clip = Clip.objects.create(
            user=self.user,
            url='https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b',
            url_hash='hash_spotify_test_1',
            title='Blinding Lights',
            content_type='music',
        )
        with patch.object(SpotifyAdapter, '_get_valid_token', return_value=None):
            result = export_clip_to_destination(clip, self.spotify_dest)
        self.assertFalse(result.success)
        self.assertIn('did not confirm', result.error)


class SpotifyApiViewsTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='api_tester@save.app',
            name='API Tester',
            password='securepassword123'
        )
        self.client.force_authenticate(user=self.user)
        self.spotify_dest = Destination.objects.create(
            user=self.user,
            provider='spotify',
            name='Spotify Music',
            is_active=True,
            config={'target_resource_name': 'Playlist: Clipper Tracks (Default)'}
        )

    def test_destination_authorize_spotify(self):
        response = self.client.post('/api/destinations/authorize/', {
            'provider': 'spotify',
            'name': 'Spotify Music',
            'access_type': 'full',
            'target_resource_name': 'Playlist: Clipper Tracks',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data.get('provider'), 'spotify')
        self.assertEqual(response.data.get('status'), 'authorized')

    def test_spotify_playlists_endpoint_without_token_returns_no_playlists(self):
        with patch.object(SpotifyAdapter, '_get_valid_token', return_value=None):
            response = self.client.get('/api/destinations/spotify/playlists/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['playlists'], [])

    def test_spotify_create_playlist_endpoint_without_token_fails(self):
        with patch.object(SpotifyAdapter, '_get_valid_token', return_value=None):
            response = self.client.post('/api/destinations/spotify/playlists/', {
                'name': 'Deep Focus Beats',
                'description': 'Lofi & Chill',
                'is_public': False,
            }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)

    def test_spotify_search_endpoint_without_token_returns_no_tracks(self):
        with patch.object(SpotifyAdapter, '_get_valid_token', return_value=None):
            response = self.client.get('/api/destinations/spotify/search/?q=Starboy')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['tracks'], [])

    def test_spotify_add_track_endpoint_without_token_fails(self):
        with patch.object(SpotifyAdapter, '_get_valid_token', return_value=None):
            response = self.client.post('/api/destinations/spotify/add-track/', {
                'playlist_id': 'clipper_tracks_default',
                'track_uri': 'spotify:track:4cOdK2wGLETKBW3PvgPWqT',
                'track_id': '4cOdK2wGLETKBW3PvgPWqT',
            }, format='json')
        self.assertEqual(response.status_code, status.HTTP_502_BAD_GATEWAY)
        self.assertIn('error', response.data)

    def test_spotify_endpoints_reject_anonymous_requests(self):
        self.client.force_authenticate(user=None)

        responses = [
            self.client.get('/api/destinations/spotify/playlists/'),
            self.client.post('/api/destinations/spotify/playlists/', {'name': 'Private'}, format='json'),
            self.client.get('/api/destinations/spotify/search/?q=track'),
            self.client.post('/api/destinations/spotify/add-track/', {'track_uri': 'spotify:track:abc'}, format='json'),
            self.client.post('/api/destinations/set-music-provider/', {'provider': 'spotify'}, format='json'),
        ]

        for response in responses:
            self.assertIn(response.status_code, (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN))

    def test_spotify_playlists_do_not_fall_back_to_another_users_connection(self):
        other_user = User.objects.create_user(
            email='other_spotify_user@save.app',
            name='Other Spotify User',
            password='securepassword123',
        )
        self.client.force_authenticate(user=other_user)

        response = self.client.get('/api/destinations/spotify/playlists/')

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(Destination.objects.filter(user=self.user, provider='spotify').count(), 1)

    def test_set_music_provider_endpoint(self):
        response = self.client.post('/api/destinations/set-music-provider/', {
            'provider': 'youtube_music',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['music_provider'], 'youtube_music')
        self.assertEqual(response.data['status'], 'success')

    def test_category_routing_rules_get_and_post(self):
        # 1. Post new category routing rule
        response = self.client.post('/api/destinations/category-rules/', {
            'rules': {
                'job': str(self.spotify_dest.id),
                'article': 'default',
            }
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'success')

        # 2. Verify GET returns updated mapping
        get_res = self.client.get('/api/destinations/category-rules/')
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(get_res.data['rules']['job'], str(self.spotify_dest.id))


class DestinationRoutingTestCase(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='routing_test@save.app',
            name='Router User',
            password='password123'
        )
        self.default_vault = Destination.objects.create(
            user=self.user,
            provider='custom_db',
            name='Save Vault (Internal Database)',
            is_default=True,
            is_active=True,
        )
        self.spotify = Destination.objects.create(
            user=self.user,
            provider='spotify',
            name='Spotify Music',
            is_default=False,
            is_active=True,
        )
        self.youtube_music = Destination.objects.create(
            user=self.user,
            provider='youtube_music',
            name='YouTube Music',
            is_default=False,
            is_active=True,
        )
        self.jobs_sheet = Destination.objects.create(
            user=self.user,
            provider='google_sheets',
            name='Google Sheets - Jobs',
            is_default=False,
            is_active=True,
            config={'content_types': ['job', 'internship']}
        )

    def test_music_routing_tier(self):
        dest = get_user_destination(self.user, content_type='music')
        self.assertIsNotNone(dest)
        self.assertIn(dest.provider, ['spotify', 'youtube_music'])

    def test_switch_preferred_music_provider(self):
        # Explicitly set YouTube Music as preferred
        self.youtube_music.config['is_preferred_music'] = True
        self.youtube_music.save()
        self.spotify.config['is_preferred_music'] = False
        self.spotify.save()

        dest = get_user_destination(self.user, content_type='music')
        self.assertEqual(dest.provider, 'youtube_music')

        # Switch to Spotify as preferred
        self.spotify.config['is_preferred_music'] = True
        self.spotify.save()
        self.youtube_music.config['is_preferred_music'] = False
        self.youtube_music.save()

        dest2 = get_user_destination(self.user, content_type='music')
        self.assertEqual(dest2.provider, 'spotify')

    def test_category_routing_tier(self):
        dest = get_user_destination(self.user, content_type='job')
        self.assertIsNotNone(dest)
        self.assertEqual(dest.pk, self.jobs_sheet.pk)

    def test_general_fallback_routing_tier(self):
        dest = get_user_destination(self.user, content_type='article')
        self.assertIsNotNone(dest)
        self.assertEqual(dest.pk, self.default_vault.pk)


class GoogleSheetsFormattingTestCase(TestCase):
    def test_format_link_formula(self):
        from apps.destinations.adapters.google_sheets import _format_link_formula

        self.assertEqual(
            _format_link_formula('https://x.com/levelsio/status/12345'),
            '=HYPERLINK("https://x.com/levelsio/status/12345", "Link ↗")',
        )
        self.assertEqual(
            _format_link_formula('https://jobs.lever.co/company/dev', 'Apply ↗'),
            '=HYPERLINK("https://jobs.lever.co/company/dev", "Apply ↗")',
        )
        self.assertEqual(_format_link_formula(''), '—')
        self.assertEqual(_format_link_formula('None'), '—')

    def test_export_clip_mock_google_sheets(self):
        from apps.destinations.adapters.google_sheets import GoogleSheetsAdapter
        from apps.destinations.models import Destination
        from apps.clips.models import Clip
        from django.utils import timezone

        user = User.objects.create_user(email='sheetsuser@save.app', password='testpassword123')
        dest = Destination.objects.create(
            user=user,
            provider='google_sheets',
            name='Google Sheets',
            config={'access_token': 'demo_google_sheets_token', 'spreadsheet_id': 'demo_sheet_id'},
            is_active=True,
        )
        clip = Clip.objects.create(
            user=user,
            url='https://x.com/levelsio/status/12345',
            title='Senior Full Stack Engineer',
            summary='Leading startup engineer role',
            content_type='job',
            created_at=timezone.now(),
        )
        adapter = GoogleSheetsAdapter()
        res = adapter.export_clip(clip, dest)
        self.assertTrue(res.success)
        self.assertIn('docs.google.com/spreadsheets', res.external_url)

    def test_beautify_endpoint_validation(self):
        user = User.objects.create_user(email='beautyuser@save.app', password='testpassword123')
        client = APIClient()
        client.force_authenticate(user=user)

        dest = Destination.objects.create(
            user=user,
            provider='google_sheets',
            name='Google Sheets',
            config={'access_token': 'demo_google_sheets_token', 'spreadsheet_id': 'demo_sheet_id'},
            is_active=True,
        )
        response = client.post(f'/api/destinations/{dest.id}/beautify/', format='json')
        self.assertIn(response.status_code, [status.HTTP_200_OK, status.HTTP_400_BAD_REQUEST])


class DestinationSyncLogTestCase(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email='synclog1@save.app', password='password123')
        self.user2 = User.objects.create_user(email='synclog2@save.app', password='password123')

        self.dest1 = Destination.objects.create(
            user=self.user1,
            provider='google_sheets',
            name='My Work Google Sheet',
            is_active=True,
        )
        self.dest2 = Destination.objects.create(
            user=self.user1,
            provider='notion',
            name='Notion Knowledge Base',
            is_active=True,
        )

        self.client = APIClient()

    def test_synclog_unauthenticated_rejected(self):
        response = self.client.get('/api/destinations/logs/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

        post_res = self.client.post('/api/destinations/logs/', {'status': 'success'})
        self.assertEqual(post_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_synclog_create_and_list_authenticated(self):
        self.client.force_authenticate(user=self.user1)

        # 1. Post a new log entry
        payload = {
            'destinationId': str(self.dest1.id),
            'clipTitle': 'Anthropic Prompt Engineering Paper',
            'status': 'success',
            'durationMs': 320,
            'payloadSize': '1.2 KB',
            'details': 'Exported successfully to tab Clips'
        }
        res = self.client.post('/api/destinations/logs/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertEqual(data['status'], 'success')
        self.assertEqual(data['clipTitle'], 'Anthropic Prompt Engineering Paper')
        self.assertEqual(data['destinationName'], 'My Work Google Sheet')
        self.assertEqual(data['durationMs'], 320)
        self.assertEqual(data['payloadSize'], '1.2 KB')

        # 2. Query logs via GET
        get_res = self.client.get('/api/destinations/logs/')
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        logs = get_res.json()
        self.assertEqual(len(logs), 1)
        self.assertEqual(logs[0]['destinationName'], 'My Work Google Sheet')

        # 3. User2 should not see User1's logs
        client2 = APIClient()
        client2.force_authenticate(user=self.user2)
        u2_res = client2.get('/api/destinations/logs/')
        self.assertEqual(u2_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(u2_res.json()), 0)

    def test_synclog_filter_by_destination_and_status(self):
        self.client.force_authenticate(user=self.user1)

        from apps.destinations.models import DestinationSyncLog

        # Create log 1 for dest1 (success)
        DestinationSyncLog.objects.create(
            user=self.user1,
            destination=self.dest1,
            destination_name=self.dest1.name,
            clip_title='Item 1',
            status='success',
        )
        # Create log 2 for dest2 (failed)
        DestinationSyncLog.objects.create(
            user=self.user1,
            destination=self.dest2,
            destination_name=self.dest2.name,
            clip_title='Item 2',
            status='failed',
        )

        # Filter by destinationId
        res_dest = self.client.get(f'/api/destinations/logs/?destinationId={self.dest1.id}')
        self.assertEqual(res_dest.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_dest.json()), 1)
        self.assertEqual(res_dest.json()[0]['destinationName'], self.dest1.name)

        # Filter by status
        res_failed = self.client.get('/api/destinations/logs/?status=failed')
        self.assertEqual(res_failed.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_failed.json()), 1)
        self.assertEqual(res_failed.json()[0]['status'], 'failed')



