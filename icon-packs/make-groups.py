# Builds what "Get the pack" on the icons page hands out: a zip per group of icons in every pack, and
# docs/icons/groups.json, the list the page shows. The page joins the groups you tick into one zip, in your browser.
# The zips go on the icon-downloads branch (raw.githubusercontent.com serves them to the page), not in main.
# Run from the repo root after changing a pack:  python icon-packs/make-groups.py <folder for the zips>
import glob, hashlib, json, os, sys, zipfile
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.dirname(os.path.abspath(__file__))
FOLDERS = ('Folder,Folder open,Zip folder,Desktop,Documents,Downloads,Music,Pictures,Videos,User folder,This PC,Network,Entire network,Recycle Bin,Recycle Bin full,'
           'Search folder,Shared,Work Folders,Stack,Album,Virtual disk,Floppy 3.5,Floppy 5.25').split(',')
GAMES = ('AION 2,ATLauncher,Battlefield 6,Blitz,Caves of Qud,EA,EA Error Reporter,EA Updater,App Recovery,Eterspire,Game,League of Legends,LTK Manager,Marathon,Minecraft,Minecraft Java,Minecraft Launcher,REDlauncher,'
         'Riot Client,Riot Vanguard,Schedule I,Soulframe,Steam,Steam WebHelper,Teamfight Tactics,The Witcher 3,Wilderings,Wilderings Playtest,Xbox,Game Bar').split(',')
WINDOWS = ('Administrative Tools,AutoPlay,Backup and Restore,BitLocker,Calculator,Camera,Character Map,Click to Do,Clock,Color Management,Command Prompt,Component Services,Computer Management,Control Panel,Copilot,Credential Manager,'
           'Date and Time,Defender Firewall,Defragment,Device Manager,Devices and Printers,Disk Cleanup,Ease of Access,Event Viewer,File History,Fonts,Get Help,Get Started,Help,Internet Options,iSCSI Initiator,Live Captions,Magnifier,'
           'Media Player,Memory Diagnostics,Microsoft Designer,Microsoft Edge,Microsoft Store,Narrator,Network and Sharing,Notepad,ODBC Data Sources,On-Screen Keyboard,OneDrive,Paint,Performance Monitor,Phone and Modem,Phone Link,Photos,'
           'Pick an app,Power Automate,Power Options,PowerShell,PowerShell ISE,Printer,Region,Registry Editor,RemoteApp,Run,Search,Search description,Search Indexer,Security and Maintenance,Security Configuration,Services,Settings,'
           'Show Desktop,Snipping Tool,Steps Recorder,Storage Spaces,Sync Center,System Configuration,System Information,Task Manager,Task Manager app,Task Manager service,Task Manager service host,Task Scheduler,Terminal,Touch Keyboard,'
           'Troubleshooting,Uninstall,USB Recovery,User Account Control,User Accounts,Voice Access,Window Switcher,Windows,Windows Firewall,Windows Media Player,Windows Security,Windows Terminal helper,Wireless Display').split(',')
KIND = {'program': 'Programs and apps', 'package': 'Programs and apps', 'icon': "Windows' own icons", 'filetype': 'File types', 'button': 'Taskbar buttons', 'place': 'Shortcuts, drives and folders'}

def tsv(folder):
    lines = open(os.path.join(ROOT, folder, 'pack.tsv'), 'rb').read().decode('utf-16').splitlines()
    return [l for l in lines if l.startswith('#')], [l for l in lines if l and not l.startswith('#')]

def grimoire_group(f):
    parts = f.split('/'); name = parts[-1][:-4]
    if len(parts) > 2: return {'File types': 'File types', 'Windows': "Windows' numbered icons", 'Badges': 'Corner badges'}[parts[1]]
    if name in FOLDERS or name.startswith('Drive'): return 'Folders, drives and places'
    return 'Games' if name in GAMES else 'Windows apps and tools' if name in WINDOWS else 'Programs'

def groups_of(pack):
    """name -> (files, pack.tsv rows)"""
    folder = pack['folder']; base = os.path.join(ROOT, folder); out = {}
    files = sorted(os.path.relpath(p, base).replace(os.sep, '/') for p in glob.glob(os.path.join(base, '**', '*'), recursive=True) if os.path.isfile(p))
    def put(g, f, row=None):
        a, b = out.setdefault(g, ([], []))
        if f not in a: a.append(f)
        if row: b.append(row)
    if pack['id'].startswith('grimoire') or os.path.exists(base + '/pack.tsv'):
        real = {f.lower(): f for f in files}; _, rows = tsv(folder); used = set()
        for g in (['Folders, drives and places', 'Programs', 'Games', 'Windows apps and tools', 'File types', "Windows' numbered icons", 'Corner badges'] if pack['id'].startswith('grimoire') else dict.fromkeys(KIND.values())): out[g] = ([], [])
        for r in rows:
            f = real[r.split('\t')[0].replace('\\', '/').lower()]; used.add(f)
            put(grimoire_group(f) if pack['id'].startswith('grimoire') else KIND[r.split('\t')[1]], f, r)
        for f in files:
            if f.endswith('.ico') and f not in used: put(grimoire_group(f) if pack['id'].startswith('grimoire') else 'Spares to pick by hand', f)
    elif pack['id'] == 'ui':
        where = {i['f']: i['w'] for i in pack['icons']}
        for f in files:
            if f.endswith('.svg'): put(where.get(os.path.basename(f)) or 'More', f)
    else:
        for f in files:
            n = os.path.basename(f)
            if n.lower().startswith(('preview', 'readme')) and '/' not in f: continue
            if pack['id'] == 'tray' and f.count('/') < 2 and f.startswith('art'): continue
            if pack['id'] == 'tray': put('Resource Redirect packages, with Apply and Revert' if f.startswith('resource') else 'Icons (.ico, eight sizes each)' if '/ico/' in f else 'Pictures (.png), ' + f.split('/')[2], f)
            elif pack['id'] == 'media':
                if '/' in f: put('Icons (.ico)' if f.startswith('ico') else 'Pictures (.png)', f)
            elif pack['id'] == 'orbs': put('Null orb (no button)' if 'null' in n.lower() else n.split(' ')[2] + ' orb', f)
            else: put(n.rsplit('.', 1)[0], f)
    return {g: v for g, v in out.items() if v[0]}

def slug(s): return '-'.join(''.join(c if c.isalnum() else ' ' for c in s.lower().replace("'", '')).split())

def build(job):
    pack, g, files, rows, out = job; top = pack['name'].replace(':', '') + '/'; base = os.path.join(ROOT, pack['folder'])
    path = os.path.join(out, pack['id'], slug(g) + '.zip'); os.makedirs(os.path.dirname(path), exist_ok=True)
    with zipfile.ZipFile(path, 'w') as z:
        def add(name, data, how=zipfile.ZIP_DEFLATED):
            i = zipfile.ZipInfo(top + name, (2026, 12, 31, 0, 0, 0)); i.compress_type = how; i.external_attr = 0o644 << 16; z.writestr(i, data, compresslevel=9)
        if rows:  # (stored, so the page can read it and join it with the other groups')
            head = [f"# {pack['name']}. Open this file with Apply a pack in Tourne'Icons.", '# picture\tkind\toriginal\tname\tprogid\tlist\tshows-from']
            add('pack.tsv', b'\xff\xfe' + ('\r\n'.join(head + rows) + '\r\n').encode('utf-16-le'), zipfile.ZIP_STORED)
        for f in files: add(f, open(os.path.join(base, f), 'rb').read())
        how = ("1. Unzip this folder anywhere (Tourne'Icons keeps its own copies).\r\n2. In Tourne'Icons (2.12.0 or newer for every entry), click Apply a pack and open pack.tsv.\r\n3. It asks before it replaces icons you set yourself. Some entries belong to every account, so Windows may ask for admin once; a box says which first.\r\n\r\nTo undo: Your changes, pick an entry, Put back original.\r\n\r\n"
               if pack['id'].startswith('grimoire') or os.path.exists(base + '/pack.tsv') else "How to use them: https://github.com/USER-TOURNE/Tourne-Style/tree/main/icon-packs\r\n\r\n")
        add('READ ME.txt', (f"{pack['name']}\r\n\r\n{how}CC BY-NC-SA 4.0. Credit: Tourne (USER-TOURNE).\r\nhttps://user-tourne.github.io/Tourne-Style/icons.html\r\n").encode())
        add('LICENSE-CC-BY-NC-SA-4.0.txt', open(os.path.join(ROOT, '..', 'LICENSE-CC-BY-NC-SA-4.0.txt'), 'rb').read().replace(b'\r\n', b'\n'))
    data = open(path, 'rb').read()
    return pack['id'], {'name': g, 'n': len(files), 'size': len(data), 'file': f"{pack['id']}/{slug(g)}.zip", 'v': hashlib.sha256(data).hexdigest()[:10]}

if __name__ == '__main__':
    out = sys.argv[1]; packs = json.load(open(os.path.join(ROOT, '..', 'docs', 'icons', 'packs.json'), encoding='utf-8')); jobs = []
    for p in packs: jobs += [(p, g, f, r, out) for g, (f, r) in groups_of(p).items()]
    res = {p['id']: [] for p in packs}
    with ProcessPoolExecutor(8) as ex:
        for pid, g in ex.map(build, jobs): res[pid].append(g)
    json.dump(res, open(os.path.join(ROOT, '..', 'docs', 'icons', 'groups.json'), 'w'), separators=(',', ':'))
    for p, gs in res.items(): print(p, sum(g['size'] for g in gs) // 1024, 'KB:', ', '.join(f"{g['name']} {g['n']}" for g in gs))
