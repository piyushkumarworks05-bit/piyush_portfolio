`film.mp4` is the main video. `film.config.json` cuts it into shots by time.
Add clips for the action beats with these names (prompts in FLOW_PROMPTS.md):
drift.mp4, chase.mp4, lookback.mp4, range.mp4. Then run:

    python3 tools/build_film.py
