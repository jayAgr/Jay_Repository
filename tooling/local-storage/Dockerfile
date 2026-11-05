# Verified storage image for Supabase CLI 3.0.0; loopback health compatibility only.
FROM docker.io/supabase/storage-api@sha256:dd4a100612635a8eb0d64387ddc38769fb30eb3ddd9b411d0fe3121e1cb223b3
COPY --chmod=755 wget /usr/local/bin/wget
LABEL org.fieldnotes.purpose="Local-only BusyBox storage health-check proxy compatibility"
