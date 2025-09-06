#!/usr/bin/env python3
"""
Test script to verify the file structure is correct for deployment
"""
import os

def check_structure():
    print("🔍 Checking file structure...")
    
    # Check if app.py exists
    if os.path.exists("app.py"):
        print("✅ app.py found")
    else:
        print("❌ app.py not found")
    
    # Check if templates directory exists
    if os.path.exists("templates"):
        print("✅ templates/ directory found")
        
        # Check for specific template files
        template_files = ["landing.html", "login.html", "signup.html", "dashboard.html"]
        for template in template_files:
            if os.path.exists(f"templates/{template}"):
                print(f"✅ templates/{template} found")
            else:
                print(f"❌ templates/{template} not found")
    else:
        print("❌ templates/ directory not found")
    
    # Check if static directory exists
    if os.path.exists("static"):
        print("✅ static/ directory found")
    else:
        print("❌ static/ directory not found")
    
    # Check if requirements.txt exists
    if os.path.exists("requirements.txt"):
        print("✅ requirements.txt found")
    else:
        print("❌ requirements.txt not found")
    
    # List all files in current directory
    print("\n📁 Files in current directory:")
    for item in os.listdir("."):
        if os.path.isdir(item):
            print(f"📁 {item}/")
        else:
            print(f"📄 {item}")

if __name__ == "__main__":
    check_structure()
