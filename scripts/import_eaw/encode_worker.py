import sys
import os
import json
import aud

def main():
    argv = sys.argv
    args = argv[argv.index("--") + 1 :] if "--" in argv else []
    if not args:
        sys.exit(1)

    with open(args[0], "r", encoding="utf-8-sig") as f:
        jobs = json.load(f)

    ok = 0
    err = 0
    for j in jobs:
        out_ogg = j["outOgg"]
        out_snd = j["outSound"]
        try:
            # Always write .sound metadata
            with open(out_snd, "w", encoding="utf-8") as sf:
                json.dump(j["soundJson"], sf, indent=2)

            if os.path.isfile(out_ogg) and os.path.getsize(out_ogg) > 256 and not j.get("force"):
                ok += 1
                continue

            snd = aud.Sound(j["src"])
            snd.write(
                out_ogg,
                rate=j.get("rate", 44100),
                channels=j.get("channels", 1),
                format=aud.FORMAT_FLOAT32,
                container=aud.CONTAINER_OGG,
                codec=aud.CODEC_VORBIS,
                bitrate=j.get("bitrate", 112000),
            )
            if os.path.isfile(out_ogg) and os.path.getsize(out_ogg) > 128:
                ok += 1
            else:
                print(f"EMPTY_OUT: {j['id']} <- {j['src']}")
                err += 1
        except Exception as e:
            print(f"ENCODE_ERR: {j['id']} <- {j['src']}: {e}")
            err += 1

    print(f"SHARD_DONE ok={ok} err={err}")
    if err > 0:
        sys.exit(2)

if __name__ == "__main__":
    main()
