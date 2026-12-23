# ESN and MSL

ESN format: NFCDCH-MC-*
- NF = Netflix
- CDCH = Cadmium Chrome
- MC = Mac (platform code)
- unique device hash

Sent as x-netflix.esn on Shakti calls. Used for DRM device limits and codec selection.

MSL (Message Security Layer):
- Content-Encoding: msl_v1
- mastertoken / entityauthdata
- headerdata (AES-CBC encrypted)
- payload encrypted
- sessiondata, renewalwindow, expiration, serialnumber, sequencenumber
- ALE for token provisioning before licensed manifest
