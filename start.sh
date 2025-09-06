#!/bin/bash
cd Dr_HeAlify_Enhanced
gunicorn app:app --bind 0.0.0.0:$PORT
