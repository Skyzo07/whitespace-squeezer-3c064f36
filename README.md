# Whitespace Squeezer

Reads the single file in `/input` (or `$MAKEFUN_INPUT_DIR`), writes the
normalized text to the same id in `/output` (or `$MAKEFUN_OUTPUT_DIR`).

Approach: one pass over the raw bytes, compacting in place (output is
never longer than input). A blank is only space (0x20) or tab (0x09)
and a line end only LF (0x0A); every other byte is ordinary text, and
UTF-8 multibyte sequences contain no bytes below 0x80, so byte-level
squeezing preserves NBSP, Unicode spaces, BOM, VT/FF, U+2028/U+2029
and all other characters byte-for-byte. A three-state machine
(line-start / in-content / space-owed) collapses each interior blank
run to one space and drops runs at line starts and ends, keeping all
LFs. Ordinary-byte stretches and blank runs are consumed by tight
inner loops; a stretch that is already in place (nothing removed yet)
is scanned without copying. Long blank runs are linear.

Measured locally (Node v24, median of 15, ~2 MB synthetic profiles
mirroring the hidden kinds plus the 2.8 MB practice file; transform
only): this version totaled 89.7 ms over 11 profiles vs 94.9 ms for a
plain per-byte state loop, 92.1 ms for stretch-copy without the
do-while inner loops, and 368.6 ms for the latin1 regex reference
style. On the practice file alone: 14.5 ms vs 34.6 ms regex.
Correctness: all 6 public examples byte-equal, empty file gives an
empty output, and 28,029 fuzz cases against a naive split/join
reference (unicode spaces, BOM, VT/FF, surrogate pairs, 200,000-blank
runs, raw-byte soup) all match.
