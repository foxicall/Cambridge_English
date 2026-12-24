"""Check every bundled asset against the current Play-only Vite build."""
from pathlib import Path
from zipfile import ZipFile
import sys

android = Path(__file__).resolve().parent
web = android.parent / 'dist-play'
bundle = android / 'app/build/outputs/bundle/release/app-release.aab'
if len(sys.argv) == 2:
    bundle = Path(sys.argv[1])


def require(condition, message):
    if not condition:
        raise SystemExit(message)


with ZipFile(bundle) as archive:
    files = set(archive.namelist())
    require('base/manifest/AndroidManifest.xml' in files, 'Missing base manifest')
    require('voicepack/manifest/AndroidManifest.xml' in files, 'Missing voice pack')
    require('base/assets/index.html' in files, 'Missing web app')
    require('base/assets/privacy.html' in files, 'Missing privacy policy')
    require('base/assets/recognition/english-0.15.tar.gz.bin' in files, 'Missing local recognition model')
    require('base/assets/educator.html' not in files, 'Unexpected educator workspace')
    require(not any('/assets/speech/' in f and f.startswith('base/') for f in files),
            'Voice clips must stay in the install-time asset pack')
    base_size = sum(i.compress_size for i in archive.infolist() if i.filename.startswith('base/'))
    # A conservative check on ZIP contents. Play Console reports actual download sizes.
    require(base_size < 200_000_000, 'Recheck compressed base size')
    count = 0
    for source in web.rglob('*'):
        if not source.is_file():
            continue
        path = source.relative_to(web).as_posix()
        pack = 'voicepack' if path.startswith('speech/') else 'base'
        name = pack + '/assets/' + path + ('.bin' if path.endswith('.tar.gz') else '')
        require(name in files, 'Missing ' + name)
        data = archive.read(name)
        require(data == source.read_bytes(), 'Unexpected content in ' + name)
        count += 1
    require(count > 0, 'First run npm run build:play')
    require(any(f.startswith('voicepack/assets/speech/') for f in files), 'Empty voice pack')
    print(f'Checked {count} web assets. Base ZIP contents occupy {base_size:,} bytes.')
