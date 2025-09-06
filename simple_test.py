#!/usr/bin/env python3
"""
Simple test to verify file structure without requiring API keys
"""
import os

def test_file_structure():
    print("🔍 Testing file structure for deployment...")
    
    # Check critical files
    critical_files = [
        "app.py",
        "requirements.txt",
        "templates/landing.html",
        "templates/login.html", 
        "templates/signup.html",
        "templates/dashboard.html",
        "static/style.css",
        "static/dashboard.js"
    ]
    
    all_good = True
    
    for file_path in critical_files:
        if os.path.exists(file_path):
            print(f"✅ {file_path}")
        else:
            print(f"❌ {file_path} - MISSING!")
            all_good = False
    
    # Check directory structure
    print("\n📁 Directory structure:")
    for root, dirs, files in os.walk("."):
        level = root.replace(".", "").count(os.sep)
        indent = " " * 2 * level
        print(f"{indent}{os.path.basename(root)}/")
        subindent = " " * 2 * (level + 1)
        for file in files:
            if not file.startswith('.'):
                print(f"{subindent}{file}")
    
    if all_good:
        print("\n🎉 All critical files present! Ready for deployment.")
        return True
    else:
        print("\n❌ Some files are missing. Please check the structure.")
        return False

if __name__ == "__main__":
    test_file_structure()
