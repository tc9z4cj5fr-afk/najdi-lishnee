# Открывает исходники игры: python3 otkryt.py  (спросит логин и пароль от игры, те же, что на входе)
import sys, io, tarfile, hashlib, getpass
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
d = open('igra-kod.bin', 'rb').read(); l = input('Логин: ').strip().lower(); p = getpass.getpass('Пароль: ').strip()
k = hashlib.pbkdf2_hmac('sha256', (l + '\n' + p).encode(), d[:16], 200000, 32)
tarfile.open(fileobj=io.BytesIO(AESGCM(k).decrypt(d[16:28], d[28:], None))).extractall(sys.argv[1] if len(sys.argv) > 1 else '.', filter='data'); print('готово')
