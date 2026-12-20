"""Compile a test APK on Windows using the installed SDK, JDK and Python."""
from pathlib import Path
import os
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / 'build'
SDK = Path(os.environ.get('ANDROID_HOME', Path.home() / 'AppData/Local/Android/Sdk'))
TOOLS = SDK / 'build-tools' / os.environ.get('BUILD_TOOLS_VERSION', '37.0.0')
PLATFORM = SDK / 'platforms' / os.environ.get('ANDROID_PLATFORM', 'android-37.2') / 'android.jar'
JDK = os.environ.get('JAVA_HOME') or next((p.parent.parent for p in
        (Path.home() / '.gradle/jdks').glob('*/bin/javac.exe')), None)
if not JDK or not PLATFORM.is_file() or not (TOOLS/'aapt2.exe').is_file():
    raise SystemExit('Vérifier JAVA_HOME, ANDROID_HOME, ANDROID_PLATFORM et BUILD_TOOLS_VERSION.')
BIN = Path(JDK) / 'bin'
ASSETS = ('index.html','app.js','style.css','miel.svg','contours.svg','grain.svg','logo.png','grading.js','food-facts.js','recipe-ai.js','library.js','catalogue.js','aliments.js','zxing.js','ingredients.js','scanner.js','vision.js','capture.js','label-text.js','label-reader.js','ocr-worker.js','tesseract.js','ocr.bin','fra.bin','LICENSE-TESSERACT','LICENSE-ZXING','tf.js','vision.json','vision.bin','recognize.js','LICENSE-TF')
KEY = BUILD / 'debug.jks'
VERSION = ET.parse(ROOT / 'AndroidManifest.xml').getroot().attrib['{http://schemas.android.com/apk/res/android}versionName']
APK = BUILD / f'Ancestraly-{VERSION}-debug.apk'

def run(*args):
    subprocess.run(list(map(str, args)), check=True, cwd=ROOT)

def build(work):
    assets = work / 'assets'
    assets.mkdir()
    for name in ASSETS:
        shutil.copyfile(ROOT.parent / name, assets / name)
    res = work / 'res'
    (res / 'drawable-nodpi').mkdir(parents=True)
    shutil.copyfile(assets / 'logo.png', res / 'drawable-nodpi/ancestraly.png')
    run(TOOLS/'aapt2.exe', 'compile', '--dir', res, '-o', work/'res.zip')
    run(TOOLS/'aapt2.exe', 'link', '-I', PLATFORM, '--manifest', ROOT/'AndroidManifest.xml',
        '-A', assets, '-o', work/'unsigned.apk', work/'res.zip')
    run(BIN/'javac.exe', '-encoding','UTF-8', '-source', '8', '-target', '8',
        '-Xlint:-options','-bootclasspath', os.pathsep.join(map(str, (PLATFORM, TOOLS/'core-lambda-stubs.jar'))),
        '-d', work, *sorted(ROOT.glob('*.java')))
    run(BIN/'java.exe', '-cp', TOOLS/'lib/d8.jar', 'com.android.tools.r8.D8',
        '--min-api', '26', '--lib', PLATFORM, '--output', work, *sorted(work.rglob('*.class')))
    with zipfile.ZipFile(work/'unsigned.apk','a') as z:
        z.write(work/'classes.dex','classes.dex',compress_type=zipfile.ZIP_DEFLATED)
    run(TOOLS/'zipalign.exe','-f','4',work/'unsigned.apk',work/'aligned.apk')
    # Local test key only. Never distribute it or use it for production signing.
    if not KEY.exists():
        run(BIN/'keytool.exe','-genkeypair','-keystore',KEY,'-alias','androiddebugkey',
            '-storepass','android','-keypass','android','-keyalg','RSA','-keysize','2048',
            '-validity','3650','-dname','CN=Ancestraly Debug')
    signer = (BIN/'java.exe','-jar',TOOLS/'lib/apksigner.jar')
    run(*signer, 'sign','--ks',KEY,'--ks-pass','pass:android','--out',work/'signed.apk',work/'aligned.apk')
    run(*signer, 'verify','--verbose',work/'signed.apk')
    with zipfile.ZipFile(work/'signed.apk') as z:
        for name in ASSETS:
            if z.read('assets/'+name) != (ROOT.parent / name).read_bytes():
                raise RuntimeError(name)
    (work/'signed.apk').replace(APK)
    print(APK)

if __name__ == '__main__':
    BUILD.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=BUILD) as folder:
        build(Path(folder))
