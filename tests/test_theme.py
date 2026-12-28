from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ThemeTest(unittest.TestCase):
    def test_generated_light_theme_is_current(self):
        result = subprocess.run([sys.executable, ROOT / 'tools/theme.py', '--check'], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == '__main__':
    unittest.main()
