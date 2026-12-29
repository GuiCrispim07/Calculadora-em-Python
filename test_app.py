import io
import json
import unittest
from decimal import Decimal
from wsgiref.util import setup_testing_defaults

from app import app
from calculator import calculate


def request(method, path, data=None):
    env = {}
    setup_testing_defaults(env)
    body = json.dumps(data).encode() if data is not None else b""
    env.update(REQUEST_METHOD=method, PATH_INFO=path, CONTENT_LENGTH=str(len(body)))
    env["wsgi.input"] = io.BytesIO(body)
    status = []
    response = b"".join(app(env, lambda s, h: status.append(s)))
    return status[0], response


class CalculatorTests(unittest.TestCase):
    def test_operations(self):
        for a, op, b, expected in [
            ("2", "+", "3", "5"), ("2", "-", "3", "-1"),
            ("12", "*", "4", "48"), ("6", "/", "4", "1.5"),
            ("0,1", "+", "0.2", "0.3"), ("25", "/", "100", "0.25"),
            ("1", "/", "3", "0.3333333333333333"),
        ]:
            with self.subTest(op=op):
                self.assertEqual(Decimal(calculate(a, op, b)), Decimal(expected))

    def test_invalid(self):
        for a, op, b in [("1", "/", "0"), ("NaN", "+", "1"),
                          ("Infinity", "-", "1"), ("1", "^", "2"), ("1e999", "+", "2"),
                          (3, "+", "2")]:
            with self.subTest(a=a, op=op):
                with self.assertRaises(ValueError):
                    calculate(a, op, b)

    def test_api_and_frontend(self):
        status, body = request("POST", "/api/action", {"a": "6", "operation": "*", "b": "7"})
        self.assertEqual(status, "200 OK")
        self.assertEqual(Decimal(json.loads(body)["result"]), Decimal(42))
        self.assertEqual(request("POST", "/api/action", {"a":"1","operation":"/","b":"0"})[0], "400 Bad Request")
        for path in ("/", "/styles.css", "/script.js"):
            self.assertEqual(request("GET", path)[0], "200 OK")
        self.assertEqual(request("GET", "/api/action")[0], "405 Method Not Allowed")
        self.assertEqual(request("GET", "/nope")[0], "404 Not Found")


if __name__ == "__main__":
    unittest.main()
