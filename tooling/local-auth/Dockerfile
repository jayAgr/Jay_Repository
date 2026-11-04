# Verified upstream auth image for Supabase CLI 3.0.0.
FROM docker.io/supabase/gotrue@sha256:1736a63078f5922b198c4cbe50f80ab9a2d3b54fe8b7b6cfb2e9dc5dbbc12c6b
USER root
COPY --chmod=755 wget /usr/local/bin/wget
USER supabase
LABEL org.fieldnotes.purpose="Local-only BusyBox loopback health-check proxy compatibility"
