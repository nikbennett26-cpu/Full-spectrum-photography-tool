# Filter curve audit

Comparison against the filter curves shipped in build 409. Existing filter IDs,
spectral values and presets are unchanged.

## Manufacturer samples

Compared 456 points at 10 nm intervals from 350 to 1100 nm across six published
MidOpt typical curves. Of these, 449 match the stored points exactly, and six
tiny negative readings (no lower than −0.04 percentage points) were already
represented as zero. Typical data do not calibrate the lens in hand.

| IR Lab ID | Published curve |
| --- | --- |
| `db475` | [MidOpt DB475/850, revision 10/2023](https://midopt.com/wp-content/uploads/specs/filters/DB475-850_Transmission_MidOpt-v10-2023.pdf) |
| `db550` | [MidOpt DB550/850](https://midopt.com/wp-content/uploads/specs/filters/DB550-850_Transmission_MidOpt.pdf) |
| `db660` | [MidOpt DB660/850](https://midopt.com/wp-content/uploads/specs/filters/DB660-850_Transmission_MidOpt.pdf) |
| `db850` | [MidOpt DB850](https://midopt.com/wp-content/uploads/specs/filters/DB850_Transmission_MidOpt.pdf) |
| `tb475` | [MidOpt TB475/550/850](https://midopt.com/wp-content/uploads/specs/filters/TB475-550-850_Transmission_MidOpt.pdf) |
| `tb550` | [MidOpt TB550/660/850](https://midopt.com/wp-content/uploads/specs/filters/TB550-660-850_Transmission_MidOpt.pdf) |

**One unresolved disagreement:** The DB475/850 PDF's numeric table says
85.78% at 850 nm, but the curve in the same PDF is near 94% there. The
same table also says 85.78% at 490 nm. That could be a transcription issue
or a difference between curves; the document does not settle it. The
prior chart-based 93.63% at 850 nm is retained and marked, not silently
replaced. The editor's 850 nm band shows a local mean, not that point sample.

## Extrapolated region

All 26 stored LEE gel curves carry the same flat 90% tail past 805 nm
from the archived digitised data. That tail is an extrapolation, not a
per-gel measurement. Added a visible note to the filter source and the
editor's picker and film fit output. Existing numbers were retained so
the same recipes still predict the same way; use caution in deep IR.
The current individual manufacturer page, e.g. [LEE 139 Primary Green](https://leefilters.com/colour/139-primary-green/),
is useful for visible comparisons, not evidence that the stored tails
are calibrated IR transmission curves.

## Automated check

From the checkout root run:
```sh
node tools/editor_filters.mjs
node tools/check-filter-curve-audit.cjs
```

The check verifies all 565 filters / 45,765 editor transmission bands
against the on-axis curves, within half of the stored rounding unit
(0.0000005 transmission fraction). It separately verifies the 456
manufacturer sample points against the 1 nm plot interpolation, flags the
documented DB475 exception and confirms the 26 LEE warnings. This tests
consistency, not the physical accuracy of unsourced filter estimates.
