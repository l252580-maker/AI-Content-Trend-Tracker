"""
User Store Module
Manages user accounts, authentication, interests, and covered topics with JSON file persistence.
"""

# Lightweight JSON-backed user store used for demo purposes. It keeps a
# simple dictionary of users in memory and persists to `users_data.json`.

import os
import json
import uuid
from datetime import datetime
from typing import Dict, List, Any, Optional

DATA_FILE = "users_data.json"

class UserStore:
    def __init__(self, data_file: str = DATA_FILE):
        self.data_file = data_file
        self.users: Dict[str, Dict[str, Any]] = {}
        self._load()
        self._ensure_demo_user()

    def _load(self):
        # Load persisted users from disk if available; otherwise start empty.
        if os.path.exists(self.data_file):
            try:
                with open(self.data_file, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self.users = data.get("users", {})
            except Exception:
                self.users = {}
        else:
            self.users = {}

    def _save(self):
        # Persist the in-memory users dictionary to disk. Failure is non-fatal
        # for the demo app, but is printed so developers can see issues.
        try:
            with open(self.data_file, "w", encoding="utf-8") as f:
                json.dump({"users": self.users}, f, indent=2)
        except Exception as e:
            print(f"Error saving user data: {e}")

    def _ensure_demo_user(self):
        """Seed a demo user if no users exist.

        This simplifies local testing by providing a known account.
        """
        if not self.users:
            demo_username = "alex"
            self.users[demo_username.lower()] = {
                "username": "alex",
                "password": "password123",
                "created_at": datetime.now().isoformat(),
                "interests": ["Artificial Intelligence", "Electric Vehicles", "Cybersecurity"],
                "covered_topics": [
                    {
                        "id": "cov_demo_1",
                        "topic": "Autonomous Driving Safety Standards 2026",
                        "interest": "Electric Vehicles",
                        "summary": "New regulatory framework for L4 self-driving vehicles.",
                        "covered_at": datetime.now().isoformat()
                    }
                ]
            }
            self._save()

    def signup(self, username: str, password: str, interests: Optional[List[str]] = None) -> Dict[str, Any]:
        # Validate input and create a new user profile persisted to disk.
        clean_user = username.strip()
        if not clean_user:
            raise ValueError("Username cannot be empty")
        
        key = clean_user.lower()
        if key in self.users:
            raise ValueError(f"Username '{clean_user}' is already taken. Please choose another.")

        if not password or len(password) < 3:
            raise ValueError("Password must be at least 3 characters long")

        initial_interests = interests if interests is not None else ["Artificial Intelligence", "Tech Innovation"]

        user_obj = {
            "username": clean_user,
            "password": password,
            "created_at": datetime.now().isoformat(),
            "interests": initial_interests,
            "covered_topics": []
        }
        self.users[key] = user_obj
        self._save()

        return self.get_profile(clean_user)

    def login(self, username: str, password: str) -> Dict[str, Any]:
        # Simple authentication: verify username exists and password matches.
        clean_user = username.strip()
        key = clean_user.lower()

        if key not in self.users:
            raise ValueError("Invalid username or password")

        user_data = self.users[key]
        if user_data.get("password") != password:
            raise ValueError("Invalid username or password")

        return self.get_profile(user_data["username"])

    def get_profile(self, username: str) -> Dict[str, Any]:
        # Return a sanitized profile object suitable for API responses.
        key = username.strip().lower()
        if key not in self.users:
            raise ValueError(f"User '{username}' not found")

        u = self.users[key]
        return {
            "username": u["username"],
            "interests": u.get("interests", []),
            "covered_topics": u.get("covered_topics", []),
            "created_at": u.get("created_at", "")
        }

    def add_interest(self, username: str, interest: str) -> List[str]:
        # Add an interest to the user's list if it's not already present.
        key = username.strip().lower()
        if key not in self.users:
            raise ValueError("User not found")

        clean_interest = interest.strip()
        if not clean_interest:
            raise ValueError("Interest cannot be empty")

        interests = self.users[key].get("interests", [])
        if not any(i.lower() == clean_interest.lower() for i in interests):
            interests.append(clean_interest)
            self.users[key]["interests"] = interests
            self._save()

        return interests

    def remove_interest(self, username: str, interest: str) -> List[str]:
        # Remove an interest from the user's profile and persist changes.
        key = username.strip().lower()
        if key not in self.users:
            raise ValueError("User not found")

        clean_interest = interest.strip().lower()
        interests = [i for i in self.users[key].get("interests", []) if i.lower() != clean_interest]
        self.users[key]["interests"] = interests
        self._save()
        return interests

    def add_covered_topic(self, username: str, topic: str, interest: str = "", summary: str = "") -> List[Dict[str, Any]]:
        # Add a covered topic record (with generated id) to the front of the list.
        key = username.strip().lower()
        if key not in self.users:
            raise ValueError("User not found")

        clean_topic = topic.strip()
        if not clean_topic:
            raise ValueError("Topic title cannot be empty")

        covered = self.users[key].get("covered_topics", [])
        # Avoid duplicates by topic text (case-insensitive).
        if not any(c.get("topic", "").lower() == clean_topic.lower() for c in covered):
            new_item = {
                "id": f"cov_{uuid.uuid4().hex[:8]}",
                "topic": clean_topic,
                "interest": interest,
                "summary": summary,
                "covered_at": datetime.now().isoformat()
            }
            covered.insert(0, new_item)
            self.users[key]["covered_topics"] = covered
            self._save()

        return covered

    def remove_covered_topic(self, username: str, topic_id: str) -> List[Dict[str, Any]]:
        # Remove a covered topic by id or by matching topic text.
        key = username.strip().lower()
        if key not in self.users:
            raise ValueError("User not found")

        covered = [c for c in self.users[key].get("covered_topics", []) if c.get("id") != topic_id and c.get("topic") != topic_id]
        self.users[key]["covered_topics"] = covered
        self._save()
        return covered
