#!/usr/bin/env python3.12
import sys
import traceback

try:
    import server
    print("Server module imported successfully")
except Exception as e:
    print("Error importing server:")
    traceback.print_exc()
    sys.exit(1)
