#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

DIST="${ZENOVA_APT_DISTRIBUTION:-trixie}"
COMPONENT="${ZENOVA_APT_COMPONENT:-main}"
POOL="${ZENOVA_DEB_POOL:-debs}"
OUT="${ZENOVA_APT_OUTPUT:-repo}"
KEY_ID="${ZENOVA_APT_SIGNING_KEY_ID:-}"

command -v apt-ftparchive >/dev/null || { echo "Missing apt-ftparchive (install apt-utils)." >&2; exit 1; }
command -v gpg >/dev/null || { echo "Missing gpg." >&2; exit 1; }
[[ -n "$KEY_ID" ]] || { echo "Set ZENOVA_APT_SIGNING_KEY_ID to the protected signing key ID." >&2; exit 1; }
[[ -d "$POOL" ]] || { echo "Package input directory not found: $POOL" >&2; exit 1; }
mapfile -t packages < <(find "$POOL" -maxdepth 1 -type f -name '*.deb' -print | sort)
(("${#packages[@]}" > 0)) || { echo "No .deb packages found in $POOL." >&2; exit 1; }

rm -rf "$OUT"
mkdir -p "$OUT/pool/main" "$OUT/dists/$DIST/$COMPONENT/binary-amd64"
install -m 0644 "${packages[@]}" "$OUT/pool/main/"

INDEX="$OUT/dists/$DIST/$COMPONENT/binary-amd64/Packages"
(
  cd "$OUT"
  apt-ftparchive packages pool/main > "dists/$DIST/$COMPONENT/binary-amd64/Packages"
)
gzip -9 -n -c "$INDEX" > "$INDEX.gz"

cat > "$OUT/apt-ftparchive.conf" <<EOF
APT::FTPArchive::Release {
  Origin "Zenova";
  Label "Zenova";
  Suite "$DIST";
  Codename "$DIST";
  Architectures "amd64";
  Components "$COMPONENT";
  Description "Official Zenova OS package archive";
};
EOF
(
  cd "$OUT"
  apt-ftparchive -c apt-ftparchive.conf release "dists/$DIST" > "dists/$DIST/Release"
)
gpg --batch --yes --local-user "$KEY_ID" --digest-algo SHA256 \
  --clearsign --output "$OUT/dists/$DIST/InRelease" "$OUT/dists/$DIST/Release"
gpg --batch --yes --local-user "$KEY_ID" --digest-algo SHA256 \
  --armor --detach-sign --output "$OUT/dists/$DIST/Release.gpg" "$OUT/dists/$DIST/Release"

echo "APT repository generated in $OUT"
echo "Distribution: $DIST / Component: $COMPONENT / Architecture: amd64"
echo "Review Release and Packages before publishing."
