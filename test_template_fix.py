#!/usr/bin/env python3
"""
Test script to verify template fix without requiring API keys
"""
import os
import sys

def test_template_paths():
    print("🧪 Testing template path fix...")
    
    # Get the directory where this script is located
    basedir = os.path.abspath(os.path.dirname(__file__))
    
    print(f"📁 Base directory: {basedir}")
    print(f"📁 Template folder: {os.path.join(basedir, 'templates')}")
    print(f"📁 Static folder: {os.path.join(basedir, 'static')}")
    print(f"📁 Templates exist: {os.path.exists(os.path.join(basedir, 'templates'))}")
    print(f"📁 Static exist: {os.path.exists(os.path.join(basedir, 'static'))}")
    
    if os.path.exists(os.path.join(basedir, 'templates')):
        template_files = os.listdir(os.path.join(basedir, 'templates'))
        print(f"📄 Template files: {template_files}")
        
        # Check for specific files
        required_templates = ['landing.html', 'login.html', 'signup.html', 'dashboard.html']
        for template in required_templates:
            if template in template_files:
                print(f"✅ {template} found")
            else:
                print(f"❌ {template} missing")
                return False
        
        print("\n🎉 All templates found! Template fix is working correctly.")
        return True
    else:
        print("❌ Templates directory not found!")
        return False

if __name__ == "__main__":
    success = test_template_paths()
    sys.exit(0 if success else 1)
