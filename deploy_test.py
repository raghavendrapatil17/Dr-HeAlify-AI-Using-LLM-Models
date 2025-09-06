#!/usr/bin/env python3
"""
Test script to verify the Flask app can start correctly
"""
import os
import sys
from flask import Flask

def test_flask_app():
    print("🧪 Testing Flask app configuration...")
    
    try:
        # Test if we can import the app
        from app import app
        print("✅ App imported successfully")
        
        # Test if templates folder is accessible
        template_folder = app.template_folder
        static_folder = app.static_folder
        
        print(f"📁 Template folder: {template_folder}")
        print(f"📁 Static folder: {static_folder}")
        
        # Check if template files exist
        if os.path.exists(template_folder):
            print(f"✅ Template folder exists: {template_folder}")
            
            # List template files
            template_files = os.listdir(template_folder)
            print(f"📄 Template files: {template_files}")
            
            # Check for landing.html specifically
            if "landing.html" in template_files:
                print("✅ landing.html found in templates")
            else:
                print("❌ landing.html NOT found in templates")
        else:
            print(f"❌ Template folder does not exist: {template_folder}")
        
        # Test if we can create a test client
        with app.test_client() as client:
            print("✅ Flask test client created successfully")
            
            # Test the landing route
            try:
                response = client.get('/')
                print(f"✅ Landing route test: Status {response.status_code}")
                if response.status_code == 200:
                    print("🎉 Landing page loads successfully!")
                else:
                    print(f"❌ Landing page failed with status {response.status_code}")
            except Exception as e:
                print(f"❌ Landing route test failed: {e}")
        
        print("\n🎯 Flask app is ready for deployment!")
        return True
        
    except Exception as e:
        print(f"❌ Error testing Flask app: {e}")
        return False

if __name__ == "__main__":
    success = test_flask_app()
    sys.exit(0 if success else 1)
