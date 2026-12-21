#!/usr/bin/env python3
"""Copies store/ios/PrivacyInfo.xcprivacy into ios/App/App/ and registers it in project.pbxproj."""
import os
import re
import shutil
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "store", "ios", "PrivacyInfo.xcprivacy")
DST = os.path.join(ROOT, "ios", "App", "App", "PrivacyInfo.xcprivacy")
PBX = os.path.join(ROOT, "ios", "App", "App.xcodeproj", "project.pbxproj")

if not os.path.exists(SRC):
    sys.exit(f"Missing {SRC}")
if not os.path.exists(PBX):
    sys.exit(f"Missing {PBX} (run `npx cap add ios` first)")

shutil.copy2(SRC, DST)

with open(PBX, "r", encoding="utf-8") as f:
    text = f.read()

if "PrivacyInfo.xcprivacy" in text:
    print("PrivacyInfo.xcprivacy already registered in project.pbxproj")
    sys.exit(0)

FILE_REF_ID = "99A1B2C3D4E5F60718293A4B"
BUILD_FILE_ID = "99B2C3D4E5F60718293A4B5C"

# 1. PBXBuildFile
text, n1 = re.subn(
    r"(/\* Begin PBXBuildFile section \*/\n)",
    rf"\1\t\t{BUILD_FILE_ID} /* PrivacyInfo.xcprivacy in Resources */ = {{isa = PBXBuildFile; fileRef = {FILE_REF_ID} /* PrivacyInfo.xcprivacy */; }};\n",
    text,
    count=1,
)
# 2. PBXFileReference
text, n2 = re.subn(
    r"(/\* Begin PBXFileReference section \*/\n)",
    rf"\1\t\t{FILE_REF_ID} /* PrivacyInfo.xcprivacy */ = {{isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = \"<group>\"; }};\n",
    text,
    count=1,
)
# 3. Add to App group (next to Info.plist)
text, n3 = re.subn(
    r"(\t\t\t\t[0-9A-F]{24} /\* Info\.plist \*/,\n)",
    rf"\1\t\t\t\t{FILE_REF_ID} /* PrivacyInfo.xcprivacy */,\n",
    text,
    count=1,
)
# 4. Add to PBXResourcesBuildPhase (files list)
text, n4 = re.subn(
    r"(/\* Begin PBXResourcesBuildPhase section \*/[\s\S]*?files = \(\n)",
    rf"\1\t\t\t\t{BUILD_FILE_ID} /* PrivacyInfo.xcprivacy in Resources */,\n",
    text,
    count=1,
)

if not (n1 and n2 and n3 and n4):
    sys.exit(f"Failed to patch project.pbxproj (counts: {n1}, {n2}, {n3}, {n4})")

with open(PBX, "w", encoding="utf-8") as f:
    f.write(text)

print("Injected PrivacyInfo.xcprivacy into ios/App/App/ and project.pbxproj")
