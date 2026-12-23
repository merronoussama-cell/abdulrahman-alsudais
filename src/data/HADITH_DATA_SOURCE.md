# NABTA Hadith data source

The bundled hadith records are generated during the Android build from the pinned
Open Hadith Data release v0.1.0:

- Project: https://github.com/samt-qa/open-hadith-data
- Release: https://github.com/samt-qa/open-hadith-data/releases/tag/v0.1.0
- Release archive SHA-256: 7d3a5f32f9a509affbb6921b8bbeaf589261e844a1e9db2a2779ea7797f20d7d
- Bukhari base edition: Shamela 1681, Sahih al-Bukhari, al-Sultaniyya (image edition of Tuq al-Najat).
- Muslim base edition: Shamela 711, Sahih Muslim, Turkish edition.

The Open Hadith Data dataset, decisions, and documentation are licensed CC BY 4.0.
See the upstream repository's LICENSE-DATA.md and README_DATA.md for the full
attribution, source methodology, and documented editorial differences.

NABTA displays each record's original full `text` field. It does not substitute
an automatically split `matn` field, infer a Companion narrator, add a narrator
formula, or silently drop records where the source's matn/isnad segmentation is
missing or uncertain. Source record IDs and edition labels are retained in the
generated asset. This is a documented source edition, not a claim that all
numbering systems used by every printed edition are identical.
