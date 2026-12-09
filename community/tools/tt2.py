"""Unpacks Tourne'Table's TT2: codes: Windows' Compression API (XPRESS with Huffman, buffer mode) in base64, which
the Table makes with VizPack. Plain Python, so the bot can read a packed code people paste on any runner."""
import base64, struct

MAGIC = 0xC0E5510A
LIMIT = 1 << 20  # (the Table's own VizUnpack limit)


def _unb64(s):
    s = "".join(s.split()).rstrip("=").replace("+", "-").replace("/", "_")
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def _huff_block(src, pos, out, end):
    """One XPRESS Huffman block (MS-XCA 2.2.4): a 256-byte table of 512 code lengths, then the bit stream."""
    if pos + 256 > len(src):
        raise ValueError("cut short")
    lens = []
    for b in src[pos:pos + 256]:
        lens += (b & 15, b >> 4)
    pos += 256
    table = [None] * (1 << 15)
    code = 0
    for ln in range(1, 16):
        for sym in range(512):
            if lens[sym] == ln:
                n = 1 << (15 - ln)
                if code + n > len(table):
                    raise ValueError("bad table")
                for i in range(code, code + n):
                    table[i] = (sym, ln)
                code += n

    def u16(p):
        return src[p] | (src[p + 1] << 8) if p + 1 < len(src) else 0

    bits = (u16(pos) << 16) | u16(pos + 2)
    pos += 4
    extra = 16
    block_end = min(end, len(out) + 65536)

    def take(n):
        nonlocal bits, extra, pos
        bits = (bits << n) & 0xFFFFFFFF
        extra -= n
        if extra < 0:
            bits |= u16(pos) << (-extra)
            extra += 16
            pos += 2

    while len(out) < block_end:
        e = table[bits >> 17]
        if e is None:
            raise ValueError("bad code")
        sym, ln = e
        take(ln)
        if sym < 256:
            out.append(sym)
            continue
        sym -= 256
        length, obits = sym & 15, sym >> 4
        # (a long length's bytes come first, then the offset's bits: MS-XCA's order)
        if length == 15:
            length = src[pos]
            pos += 1
            if length == 255:
                length = u16(pos)
                pos += 2
                if length == 0:
                    length = struct.unpack_from("<I", src, pos)[0]
                    pos += 4
                if length < 15:
                    raise ValueError("bad length")
                length -= 15
            length += 15
        length += 3
        offset = ((bits >> (32 - obits)) if obits else 0) | (1 << obits)
        take(obits)
        if offset > len(out):
            raise ValueError("bad offset")
        for _ in range(length):
            out.append(out[-offset])
    return pos


def xpress_huff(data):
    """The Compression API's buffer: a 24-byte header (magic, algorithm, size, chunk size), then chunks, each a 4-byte
    packed size and the packed bytes (stored as is when that size is the chunk's whole)."""
    if len(data) < 24 or struct.unpack_from("<I", data, 0)[0] != MAGIC:
        raise ValueError("not a packed setup")
    total, chunk = struct.unpack_from("<QQ", data, 8)
    if total > LIMIT or not chunk:
        raise ValueError("too large")
    out, pos = bytearray(), 24
    while len(out) < total:
        if pos + 4 > len(data):
            raise ValueError("cut short")
        size = struct.unpack_from("<I", data, pos)[0]
        pos += 4
        want = min(chunk, total - len(out))
        piece = data[pos:pos + size]
        if size == want:
            out += piece
        else:
            o = bytearray()
            p = 0
            while len(o) < want:
                p = _huff_block(piece, p, o, want)
            out += o[:want]
        pos += size
    return bytes(out[:total])


def unpack(code):
    """A TT2: or TT2T: code back to its setup text; None when it isn't one or doesn't unpack."""
    code = code.strip()
    try:
        if code.startswith("TT2:"):
            return xpress_huff(_unb64(code[4:])).decode("utf-8")
        if code.startswith("TT2T:"):
            return _unb64(code[5:]).decode("utf-8")
    except Exception:
        return None
    return None
