import unittest

from backend.main import check_password, make_password_hash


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


if __name__ == "__main__":
    unittest.main()
