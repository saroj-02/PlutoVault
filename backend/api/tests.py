from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class AuthenticationTests(APITestCase):
	def test_registration_and_mixed_case_login(self):
		registration = self.client.post(reverse('register'), {
			'username': 'CinemaFan',
			'email': 'CINEMA@EXAMPLE.COM',
			'password': 'StrongPass1!',
		}, format='json')

		self.assertEqual(registration.status_code, status.HTTP_201_CREATED)
		self.assertEqual(registration.data['username'], 'cinemafan')
		self.assertEqual(registration.data['email'], 'cinema@example.com')

		login = self.client.post(reverse('token_obtain_pair'), {
			'username': 'CINEMAFAN',
			'password': 'StrongPass1!',
		}, format='json')

		self.assertEqual(login.status_code, status.HTTP_200_OK)
		self.assertIn('access', login.data)
		self.assertIn('refresh', login.data)
		self.assertEqual(login.data['username'], 'cinemafan')
