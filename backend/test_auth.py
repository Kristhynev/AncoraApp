import unittest
from unittest.mock import MagicMock, patch
from urllib.parse import parse_qs, urlsplit

from backend.main import check_password, frontend_home, make_password_hash, seed_user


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


if __name__ == "__main__":
    unittest.main()
