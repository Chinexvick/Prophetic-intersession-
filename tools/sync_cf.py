#!/usr/bin/env python3
"""Copies cf-shared/ into each Cloudflare Pages project's functions/ folder and writes the route files.
Run after editing anything in cf-shared/.  (Pages needs functions/ inside each project's root directory.)"""
import os, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECTS = {
  "v5":        {"submit": 40000, "content": 6e6, "media": 6e6, "youtube": 6e6},
  "admin-app": {"auth": 20000, "admin": 6e6, "media": 6e6},
}
for proj, routes in PROJECTS.items():
    fn = os.path.join(R, proj, "functions")
    shutil.rmtree(fn, ignore_errors=True)
    os.makedirs(os.path.join(fn, "api"))
    shutil.copytree(os.path.join(R, "cf-shared", "_lib"), os.path.join(fn, "_lib"))
    shutil.copytree(os.path.join(R, "cf-shared", "handlers"), os.path.join(fn, "_lib", "handlers"),
                    ignore=shutil.ignore_patterns(*[h + ".js" for h in ("submit","content","youtube","auth","admin") if h not in routes and h != "media"]))
    for name, lim in routes.items():
        open(os.path.join(fn, "api", name + ".js"), "w").write(
            'import { wrap } from "../_lib/shim.js";\nimport handler from "../_lib/handlers/%s.js";\nexport const onRequest = wrap(handler, { limit: %d });\n' % (name, int(lim)))
print("synced")
