"""Generate byte-only bounded adaptation of LZMA-JS 2.3.2 decompression.
Original MIT code retained verbatim in vendor/lzma239/upstream-lzma-d.js."""
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'vendor/lzma239'
s=(p/'upstream-lzma-d.js').read_text()
s=s.replace('var LZMA = (function () {','var RivasLZMA239 = (function () {',1)
# No string/UTF8 heuristic. This transport always represents bytes.
i=s.index('    function decode(utf) {');j=s.index('    /** de */',i)
s=s[:i]+'    function decode(bytes) { return bytes; }\n'+s[j:]
s=s.replace('data.length = this$static.count;\n        return data;','if (data.length !== this$static.count) throw new Error("LZMA: output length mismatch");\n        return data;')
s=s.replace('arraycopy(buf, off, this$static.buf, this$static.count, len);','if (this$static.count + len > this$static.buf.length) throw new Error("LZMA: output exceeds declared size");\n        this$static.buf.set(buf.subarray(off, off+len), this$static.count);')
s=s.replace('this$static._buffer = initDim(windowSize);','if (windowSize > 4194304) throw new Error("LZMA: dictionary too large");\n            this$static._buffer = new Uint8Array(windowSize);')
s=s.replace('this$static.chunker = $CodeInChunks(decoder, input, output, this$static.length_0);','var expected = toDouble(this$static.length_0);\n        if (expected < 1 || expected > 16777216) throw new Error("LZMA: invalid output size");\n        output.buf = new Uint8Array(expected);\n        this$static.chunker = $CodeInChunks(decoder, input, output, this$static.length_0);')
i=s.index('    /// If we\'re in a Web Worker');j=s.index('    return {',i);s=s[:i]+s[j:]
s=s.replace('this.LZMA = this.LZMA_WORKER = LZMA;','')
# note modifications in source.
s='/* Rivas adapter: fixed-size byte output, bounded typed dictionary, no worker message handler. MIT. */\n'+s
(p/'lzma-d-rivas.js').write_text(s)
