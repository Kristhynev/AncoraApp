import asyncio
import json
import unittest
from unittest.mock import MagicMock, patch
from urllib.parse import parse_qs, urlsplit

from fastapi import HTTPException
from starlette.requests import Request

from backend.main import User, check_password, frontend_home, make_password_hash, seed_user, update_profile


class PasswordHashTests(unittest.TestCase):
    def test_verifies_existing_node_scrypt_hash(self):
        stored = (
            "scrypt$00112233445566778899aabbccddeeff$"
            "acc64a2291ad2793a78b8975e7f28f877a6373d5b2f9306b787912efbca690fa"
            "0df9e0f4103ec357f1f4d2c102a42011057285a73a6a4bdfa99fcc0545727174"
        )

        self.assertTrue(check_password("compatibility-check", stored))
        self.assertFalse(check_password("incorrect-password", stored))

    def test_verifies_new_hashes(self):
        stored = make_password_hash("new-password")

        self.assertTrue(check_password("new-password", stored))
        self.assertFalse(check_password("incorrect-password", stored))


class FrontendRedirectTests(unittest.TestCase):
    def test_frontend_home_preserves_query_and_adds_cache_buster(self):
        with patch.dict("os.environ", {"FRONTEND_URL": "https://kristhynev.github.io/AncoraApp/"}):
            url = frontend_home({"authError": "Google login is not configured"})

        parsed = urlsplit(url)
        query = parse_qs(parsed.query)
        self.assertEqual(parsed.path, "/AncoraApp/")
        self.assertEqual(query["authError"], ["Google login is not configured"])
        self.assertTrue(query.get("_"))


class SeedUserTests(unittest.TestCase):
    def test_skips_samples_when_user_already_has_data(self):
        db = MagicMock()
        db.execute.return_value.rowcount = 1
        db.scalar.return_value = 1

        seed_user(db, 7)

        db.add_all.assert_not_called()
        db.commit.assert_called_once()


class ProfileUpdateTests(unittest.TestCase):
    def request(self, body):
        body_bytes = json.dumps(body).encode()

        async def receive():
            return {"type": "http.request", "body": body_bytes, "more_body": False}

        scope = {
            "type": "http",
            "method": "PATCH",
            "path": "/api/profile",
            "raw_path": b"/api/profile",
            "query_string": b"",
            "headers": [(b"content-type", b"application/json")],
            "server": ("test", 80),
            "client": ("test", 1234),
            "scheme": "http",
            "http_version": "1.1",
        }
        return Request(scope, receive)

    def user(self):
        return User(
            id=7,
            name="Nome antigo",
            email="antigo@example.com",
            password_hash=make_password_hash("senha-atual"),
            accent="ink",
            low_energy=False,
            guardian="musico",
        )

    def test_updates_name_email_and_password(self):
        user = self.user()
        db = MagicMock()
        db.scalar.return_value = None

        with patch("backend.main.require_user", return_value=user):
            result = asyncio.run(update_profile(
                self.request({
                    "name": "Nome novo",
                    "email": "novo@example.com",
                    "currentPassword": "senha-atual",
                    "newPassword": "senha-nova-123",
                }),
                db,
            ))

        self.assertEqual(result["user"]["name"], "Nome novo")
        self.assertEqual(result["user"]["email"], "novo@example.com")
        self.assertTrue(check_password("senha-nova-123", user.password_hash))
        db.commit.assert_called_once()

    def test_rejects_sensitive_changes_without_current_password(self):
        db = MagicMock()
        user = self.user()

        with patch("backend.main.require_user", return_value=user):
            with self.assertRaises(HTTPException) as raised:
                asyncio.run(update_profile(
                    self.request({"email": "novo@example.com"}),
                    db,
                ))

        self.assertEqual(raised.exception.status_code, 401)
        db.commit.assert_not_called()


if __name__ == "__main__":
    unittest.main()
