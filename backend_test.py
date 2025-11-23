#!/usr/bin/env python3
"""
Backend API Test Suite for Real Estate Platform - Property Deletion Testing
Tests the following property deletion scenarios:
- Test 1: Create a test property (POST /api/properties)
- Test 2: Delete property by owner (DELETE /api/properties/{property_id})
- Test 3: Verify property is deleted (GET /api/properties/{property_id} should return 404)
- Test 4: Delete property by different user (should fail with 403)
- Test 5: Delete property by admin (should succeed)
- Test 6: Additional tests for edge cases (non-existent property, unauthorized access)

Previous Phase 1 & 2 endpoints also included:
- Map Settings API - Get Default Settings: GET /api/map-settings
- Admin Map Settings - Get: GET /api/admin/map-settings (with admin authentication)
- Admin Map Settings - Update: PUT /api/admin/map-settings (with admin authentication)
- Search Fields with use_in: GET /api/search-fields (همه فیلدها باید use_in داشته باشند)
- Properties Endpoint (status filter): GET /api/properties?status=all
- Property Creation: POST /api/properties (with published status)
- Property Listing: GET /api/properties (with status filters)
- Lead Creation: POST /api/leads (Request Tour functionality)
- Favorites: POST /api/favorites (Add to favorites functionality)
- Admin Search Fields: GET /api/admin/search-fields (Get all search fields)
- POST /api/admin/search-fields (Create new search field)
- PUT /api/admin/search-fields/{field_id} (Update search field)
- DELETE /api/admin/search-fields/{field_id} (Delete search field)
- POST /api/admin/search-fields/reorder (Reorder search fields)
- Login & User Creation: POST /api/admin/users, POST /api/auth/login, GET /api/auth/me
"""

import requests
import json
import uuid
from datetime import datetime

# Get backend URL from frontend .env
BACKEND_URL = "https://admin-message-test.preview.emergentagent.com/api"

class PropertyTester:
    def __init__(self):
        self.backend_url = BACKEND_URL
        self.session = requests.Session()
        self.admin_token = None
        self.admin_id = None
        self.agent_token = None
        self.agent_id = None
        self.regular_user_token = None
        self.regular_user_id = None
        self.test_results = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "timestamp": datetime.now().isoformat()
        }
        if details:
            result["details"] = details
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        if details and not success:
            print(f"   Details: {details}")
    
    def register_test_user(self, role="user"):
        """Register a test user and return token"""
        try:
            user_data = {
                "username": f"testuser_{role}_{uuid.uuid4().hex[:8]}",
                "email": f"test_{role}_{uuid.uuid4().hex[:8]}@example.com",
                "password": "TestPassword123!",
                "full_name": f"Test {role.title()} User",
                "phone": f"09123456789",
                "role": role
            }
            
            response = self.session.post(f"{self.backend_url}/auth/register", json=user_data)
            
            if response.status_code == 200:
                data = response.json()
                token = data.get("access_token")
                user_id = data.get("user", {}).get("id")
                self.log_result(f"{role.title()} User Registration", True, f"{role.title()} user registered successfully with ID: {user_id}")
                return token, user_id
            else:
                self.log_result(f"{role.title()} User Registration", False, f"Registration failed: {response.status_code}", response.text)
                return None, None
                
        except Exception as e:
            self.log_result(f"{role.title()} User Registration", False, f"Registration error: {str(e)}")
            return None, None
    
    def create_property(self, token, property_data):
        """Create a new property"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.post(
                f"{self.backend_url}/properties",
                json=property_data,
                headers=headers
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                property_id = data.get("id")
                self.log_result("Create Property", True, f"Property created successfully with ID: {property_id}")
                return property_id, data
            else:
                self.log_result("Create Property", False, f"Failed to create property: {response.status_code}", response.text)
                return None, None
                
        except Exception as e:
            self.log_result("Create Property", False, f"Create property error: {str(e)}")
            return None, None
    
    def verify_property_structure(self, property_data):
        """Verify that property has all required fields"""
        required_fields = [
            "id", "title", "description", "property_type", "listing_type", 
            "price", "area", "bedrooms", "bathrooms", "parking", "city", 
            "address", "slug", "agent_id", "created_at", "updated_at"
        ]
        
        missing_fields = [field for field in required_fields if field not in property_data]
        
        if not missing_fields:
            self.log_result("Property Structure Verification", True, "Property has all required fields")
            return True
        else:
            self.log_result("Property Structure Verification", False, f"Missing fields: {', '.join(missing_fields)}")
            return False
    
    def verify_property_data_integrity(self, property_data, original_data):
        """Verify that returned property data matches input data"""
        checks = [
            ("title", "آپارتمان تست"),
            ("description", "توضیحات تست"),
            ("property_type", "apartment"),
            ("listing_type", "sale"),
            ("price", 1000000),
            ("area", 100),
            ("bedrooms", 2),
            ("bathrooms", 1),
            ("parking", 1),
            ("city", "تهران"),
            ("address", "آدرس تست")
        ]
        
        mismatches = []
        for field, expected_value in checks:
            actual_value = property_data.get(field)
            if actual_value != expected_value:
                mismatches.append(f"{field}: expected {expected_value}, got {actual_value}")
        
        if not mismatches:
            self.log_result("Property Data Integrity", True, "All property data matches input")
            return True
        else:
            self.log_result("Property Data Integrity", False, f"Data mismatches: {'; '.join(mismatches)}")
            return False
    
    def test_property_creation_unauthorized(self):
        """Test property creation without authentication"""
        try:
            property_data = {
                "title": "آپارتمان تست",
                "description": "توضیحات تست",
                "property_type": "apartment",
                "listing_type": "sale",
                "price": 1000000,
                "area": 100,
                "bedrooms": 2,
                "bathrooms": 1,
                "parking": 1,
                "city": "تهران",
                "address": "آدرس تست",
                "amenities": [],
                "extra_fields": {}
            }
            
            response = self.session.post(f"{self.backend_url}/properties", json=property_data)
            
            if response.status_code in [401, 403]:
                self.log_result("Unauthorized Property Creation", True, f"Correctly rejected unauthorized request ({response.status_code})")
                return True
            else:
                self.log_result("Unauthorized Property Creation", False, f"Should reject unauthorized request but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Unauthorized Property Creation", False, f"Error testing unauthorized access: {str(e)}")
            return False
    
    def test_property_creation_regular_user(self, regular_token):
        """Test property creation with regular user (should fail)"""
        try:
            headers = {"Authorization": f"Bearer {regular_token}"}
            property_data = {
                "title": "آپارتمان تست",
                "description": "توضیحات تست",
                "property_type": "apartment",
                "listing_type": "sale",
                "price": 1000000,
                "area": 100,
                "bedrooms": 2,
                "bathrooms": 1,
                "parking": 1,
                "city": "تهران",
                "address": "آدرس تست",
                "amenities": [],
                "extra_fields": {}
            }
            
            response = self.session.post(
                f"{self.backend_url}/properties",
                json=property_data,
                headers=headers
            )
            
            if response.status_code == 403:
                self.log_result("Regular User Property Creation", True, "Correctly rejected regular user request (403)")
                return True
            else:
                self.log_result("Regular User Property Creation", False, f"Should reject regular user but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Regular User Property Creation", False, f"Error testing regular user access: {str(e)}")
            return False
    
    def run_property_creation_test(self):
        """Run comprehensive property creation tests"""
        print("🚀 Starting Property Creation API Tests...")
        print("=" * 60)
        
        # Step 1: Register test users
        print("\n📝 Step 1: User Registration")
        self.agent_token, self.agent_id = self.register_test_user("agent")
        self.admin_token, self.admin_id = self.register_test_user("admin")
        self.regular_user_token, self.regular_user_id = self.register_test_user("user")
        
        if not self.agent_token or not self.admin_token or not self.regular_user_token:
            print("❌ Cannot proceed without valid users")
            return False
        
        # Step 2: Test unauthorized access
        print("\n🔒 Step 2: Test Unauthorized Property Creation")
        self.test_property_creation_unauthorized()
        
        # Step 3: Test regular user access (should fail)
        print("\n🚫 Step 3: Test Regular User Property Creation")
        self.test_property_creation_regular_user(self.regular_user_token)
        
        # Step 4: Test agent property creation
        print("\n🏠 Step 4: Test Agent Property Creation")
        agent_property_data = {
            "title": "آپارتمان تست",
            "description": "توضیحات تست",
            "property_type": "apartment",
            "listing_type": "sale",
            "price": 1000000,
            "area": 100,
            "bedrooms": 2,
            "bathrooms": 1,
            "parking": 1,
            "city": "تهران",
            "address": "آدرس تست",
            "amenities": [],
            "extra_fields": {}
        }
        
        agent_property_id, agent_property_response = self.create_property(self.agent_token, agent_property_data)
        
        if agent_property_response:
            # Verify structure
            self.verify_property_structure(agent_property_response)
            
            # Verify data integrity
            self.verify_property_data_integrity(agent_property_response, agent_property_data)
            
            # Verify agent_id is set correctly
            if agent_property_response.get("agent_id") == self.agent_id:
                self.log_result("Agent ID Assignment", True, "Property correctly assigned to agent")
            else:
                self.log_result("Agent ID Assignment", False, f"Expected agent_id {self.agent_id}, got {agent_property_response.get('agent_id')}")
            
            # Verify slug is generated
            if agent_property_response.get("slug"):
                self.log_result("Slug Generation", True, f"Slug generated: {agent_property_response.get('slug')}")
            else:
                self.log_result("Slug Generation", False, "No slug generated")
        
        # Step 5: Test admin property creation
        print("\n👑 Step 5: Test Admin Property Creation")
        admin_property_data = {
            "title": "ویلای لوکس ادمین",
            "description": "ویلای لوکس برای تست ادمین",
            "property_type": "villa",
            "listing_type": "rent",
            "price": 5000000,
            "area": 250,
            "bedrooms": 4,
            "bathrooms": 3,
            "parking": 2,
            "city": "شیراز",
            "address": "آدرس ویلا",
            "amenities": ["استخر", "باغ"],
            "extra_fields": {"has_pool": True, "garden_area": 100}
        }
        
        admin_property_id, admin_property_response = self.create_property(self.admin_token, admin_property_data)
        
        if admin_property_response:
            # Verify structure
            self.verify_property_structure(admin_property_response)
            
            # Verify amenities are preserved
            if admin_property_response.get("amenities") == ["استخر", "باغ"]:
                self.log_result("Amenities Preservation", True, "Amenities correctly preserved")
            else:
                self.log_result("Amenities Preservation", False, f"Amenities mismatch: {admin_property_response.get('amenities')}")
            
            # Verify extra_fields are preserved
            expected_extra = {"has_pool": True, "garden_area": 100}
            if admin_property_response.get("extra_fields") == expected_extra:
                self.log_result("Extra Fields Preservation", True, "Extra fields correctly preserved")
            else:
                self.log_result("Extra Fields Preservation", False, f"Extra fields mismatch: {admin_property_response.get('extra_fields')}")
        
        # Step 6: Test property creation with missing required fields
        print("\n❌ Step 6: Test Property Creation with Missing Fields")
        incomplete_property_data = {
            "title": "آپارتمان ناقص",
            "description": "توضیحات ناقص",
            # Missing required fields like property_type, listing_type, etc.
        }
        
        try:
            headers = {"Authorization": f"Bearer {self.agent_token}"}
            response = self.session.post(
                f"{self.backend_url}/properties",
                json=incomplete_property_data,
                headers=headers
            )
            
            if response.status_code == 422:  # Pydantic validation error
                self.log_result("Missing Fields Validation", True, "Correctly rejected incomplete data (422)")
            else:
                self.log_result("Missing Fields Validation", False, f"Should reject incomplete data but got: {response.status_code}")
                
        except Exception as e:
            self.log_result("Missing Fields Validation", False, f"Error testing incomplete data: {str(e)}")
        
        # Step 7: Test property creation with invalid data types
        print("\n🔢 Step 7: Test Property Creation with Invalid Data Types")
        invalid_property_data = {
            "title": "آپارتمان تست",
            "description": "توضیحات تست",
            "property_type": "apartment",
            "listing_type": "sale",
            "price": "invalid_price",  # Should be number
            "area": "invalid_area",    # Should be number
            "bedrooms": "invalid_bedrooms",  # Should be number
            "bathrooms": 1,
            "parking": 1,
            "city": "تهران",
            "address": "آدرس تست",
            "amenities": [],
            "extra_fields": {}
        }
        
        try:
            headers = {"Authorization": f"Bearer {self.agent_token}"}
            response = self.session.post(
                f"{self.backend_url}/properties",
                json=invalid_property_data,
                headers=headers
            )
            
            if response.status_code == 422:  # Pydantic validation error
                self.log_result("Invalid Data Types Validation", True, "Correctly rejected invalid data types (422)")
            else:
                self.log_result("Invalid Data Types Validation", False, f"Should reject invalid data types but got: {response.status_code}")
                
        except Exception as e:
            self.log_result("Invalid Data Types Validation", False, f"Error testing invalid data types: {str(e)}")
        
        return True
    
    def get_search_fields(self, token):
        """Get all search fields"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.get(
                f"{self.backend_url}/admin/search-fields",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                count = len(data) if isinstance(data, list) else 0
                self.log_result("Get Search Fields", True, f"Retrieved {count} search fields")
                return data
            else:
                self.log_result("Get Search Fields", False, f"Failed to get search fields: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get Search Fields", False, f"Get search fields error: {str(e)}")
            return None
    
    def create_search_field(self, token, field_data):
        """Create a new search field"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.post(
                f"{self.backend_url}/admin/search-fields",
                json=field_data,
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                field_id = data.get("id")
                self.log_result("Create Search Field", True, f"Search field created with ID: {field_id}")
                return field_id, data
            else:
                self.log_result("Create Search Field", False, f"Failed to create search field: {response.status_code}", response.text)
                return None, None
                
        except Exception as e:
            self.log_result("Create Search Field", False, f"Create search field error: {str(e)}")
            return None, None
    
    def update_search_field(self, token, field_id, field_data):
        """Update a search field"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.put(
                f"{self.backend_url}/admin/search-fields/{field_id}",
                json=field_data,
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("Update Search Field", True, f"Search field {field_id} updated successfully")
                return data
            else:
                self.log_result("Update Search Field", False, f"Failed to update search field: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Update Search Field", False, f"Update search field error: {str(e)}")
            return None
    
    def delete_search_field(self, token, field_id):
        """Delete a search field"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.delete(
                f"{self.backend_url}/admin/search-fields/{field_id}",
                headers=headers
            )
            
            if response.status_code == 200:
                self.log_result("Delete Search Field", True, f"Search field {field_id} deleted successfully")
                return True
            else:
                self.log_result("Delete Search Field", False, f"Failed to delete search field: {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_result("Delete Search Field", False, f"Delete search field error: {str(e)}")
            return False
    
    def reorder_search_fields(self, token, field_ids):
        """Reorder search fields"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.post(
                f"{self.backend_url}/admin/search-fields/reorder",
                json=field_ids,
                headers=headers
            )
            
            if response.status_code == 200:
                self.log_result("Reorder Search Fields", True, "Search fields reordered successfully")
                return True
            else:
                self.log_result("Reorder Search Fields", False, f"Failed to reorder search fields: {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_result("Reorder Search Fields", False, f"Reorder search fields error: {str(e)}")
            return False
    
    def test_non_admin_access(self, regular_token):
        """Test that non-admin users cannot access admin endpoints"""
        try:
            headers = {"Authorization": f"Bearer {regular_token}"}
            
            # Test GET endpoint
            response = self.session.get(
                f"{self.backend_url}/admin/search-fields",
                headers=headers
            )
            
            if response.status_code == 403:
                self.log_result("Non-Admin Access Test (GET)", True, "Correctly rejected non-admin request (403)")
            else:
                self.log_result("Non-Admin Access Test (GET)", False, f"Should reject non-admin request but got: {response.status_code}")
            
            # Test POST endpoint
            test_field = {
                "name_fa": "تست",
                "name_en": "test_field",
                "field_type": "text",
                "is_active": True,
                "order": 10
            }
            
            response = self.session.post(
                f"{self.backend_url}/admin/search-fields",
                json=test_field,
                headers=headers
            )
            
            if response.status_code == 403:
                self.log_result("Non-Admin Access Test (POST)", True, "Correctly rejected non-admin request (403)")
            else:
                self.log_result("Non-Admin Access Test (POST)", False, f"Should reject non-admin request but got: {response.status_code}")
                
        except Exception as e:
            self.log_result("Non-Admin Access Test", False, f"Non-admin access test error: {str(e)}")
    
    def test_unauthorized_access(self):
        """Test accessing admin endpoints without authentication"""
        try:
            # Test without token
            response = self.session.get(f"{self.backend_url}/admin/search-fields")
            
            if response.status_code in [401, 403]:
                self.log_result("Unauthorized Access Test", True, f"Correctly rejected unauthenticated request ({response.status_code})")
            else:
                self.log_result("Unauthorized Access Test", False, f"Should reject unauthenticated request but got: {response.status_code}")
                
        except Exception as e:
            self.log_result("Unauthorized Access Test", False, f"Unauthorized access test error: {str(e)}")
    
    def get_active_search_fields(self):
        """Get active search fields (public endpoint)"""
        try:
            response = self.session.get(f"{self.backend_url}/search-fields")
            
            if response.status_code == 200:
                data = response.json()
                count = len(data) if isinstance(data, list) else 0
                self.log_result("Get Active Search Fields", True, f"Retrieved {count} active search fields")
                return data
            else:
                self.log_result("Get Active Search Fields", False, f"Failed to get active search fields: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get Active Search Fields", False, f"Get active search fields error: {str(e)}")
            return None
    
    def verify_default_fields(self, fields):
        """Verify that default fields are present and correct"""
        if not fields:
            self.log_result("Default Fields Verification", False, "No fields returned")
            return False
        
        # Expected default fields (core fields that should always be present)
        expected_fields = ["search", "listing_type", "property_type", "city", "bedrooms", "price_range"]
        
        # Get field names from response
        field_names = [field.get("name_en") for field in fields if field.get("name_en")]
        
        # Check if all expected core fields are present
        missing_fields = [field for field in expected_fields if field not in field_names]
        present_core_fields = [field for field in expected_fields if field in field_names]
        
        if not missing_fields:
            self.log_result("Default Fields Verification", True, f"All 6 core fields present: {', '.join(present_core_fields)}. Total fields: {len(field_names)}")
            return True
        else:
            self.log_result("Default Fields Verification", False, f"Missing core fields: {', '.join(missing_fields)}")
            return False
    
    def verify_fields_sorted_by_order(self, fields):
        """Verify that fields are sorted by order"""
        if not fields:
            self.log_result("Fields Order Verification", False, "No fields to verify")
            return False
        
        orders = [field.get("order", 0) for field in fields]
        is_sorted = orders == sorted(orders)
        
        if is_sorted:
            self.log_result("Fields Order Verification", True, f"Fields correctly sorted by order: {orders}")
        else:
            self.log_result("Fields Order Verification", False, f"Fields not sorted by order. Got: {orders}, Expected: {sorted(orders)}")
        
        return is_sorted
    
    def verify_all_fields_active(self, fields):
        """Verify that all returned fields have is_active=true"""
        if not fields:
            self.log_result("Active Fields Verification", False, "No fields to verify")
            return False
        
        inactive_fields = [field.get("name_en") for field in fields if not field.get("is_active", False)]
        
        if not inactive_fields:
            self.log_result("Active Fields Verification", True, f"All {len(fields)} fields are active")
            return True
        else:
            self.log_result("Active Fields Verification", False, f"Found inactive fields: {', '.join(inactive_fields)}")
            return False
    
    def verify_field_structure(self, fields):
        """Verify that each field has required structure"""
        if not fields:
            self.log_result("Field Structure Verification", False, "No fields to verify")
            return False
        
        required_fields = ["id", "name_fa", "name_en", "field_type", "order", "is_active"]
        
        for i, field in enumerate(fields):
            missing_fields = [req_field for req_field in required_fields if req_field not in field]
            if missing_fields:
                self.log_result("Field Structure Verification", False, f"Field {i+1} missing: {', '.join(missing_fields)}")
                return False
            
            # Check if select fields have options
            if field.get("field_type") == "select" and "options" not in field:
                self.log_result("Field Structure Verification", False, f"Select field '{field.get('name_en')}' missing options")
                return False
        
        self.log_result("Field Structure Verification", True, f"All {len(fields)} fields have correct structure")
        return True
    
    def test_property_status_published(self, token):
        """Test that new properties are created with status='published'"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            property_data = {
                "title": "ملک تست با وضعیت منتشر شده",
                "description": "این ملک باید با وضعیت published ایجاد شود",
                "property_type": "apartment",
                "listing_type": "sale",
                "price": 2000000,
                "area": 120,
                "bedrooms": 3,
                "bathrooms": 2,
                "parking": 1,
                "city": "تهران",
                "address": "آدرس تست",
                "amenities": [],
                "extra_fields": {}
            }
            
            response = self.session.post(
                f"{self.backend_url}/properties",
                json=property_data,
                headers=headers
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                status = data.get("status")
                if status == "published":
                    self.log_result("Property Status Published", True, f"Property created with status='published' as expected")
                    return data.get("id"), data
                else:
                    self.log_result("Property Status Published", False, f"Expected status='published', got '{status}'")
                    return None, None
            else:
                self.log_result("Property Status Published", False, f"Failed to create property: {response.status_code}", response.text)
                return None, None
                
        except Exception as e:
            self.log_result("Property Status Published", False, f"Error testing property status: {str(e)}")
            return None, None
    
    def test_get_properties_status_all(self):
        """Test GET /api/properties?status=all returns all properties"""
        try:
            response = self.session.get(f"{self.backend_url}/properties?status=all")
            
            if response.status_code == 200:
                data = response.json()
                properties = data.get("properties", [])
                total = data.get("total", 0)
                self.log_result("Get Properties Status All", True, f"Retrieved {len(properties)} properties with status=all (total: {total})")
                return properties
            else:
                self.log_result("Get Properties Status All", False, f"Failed to get properties: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get Properties Status All", False, f"Error getting properties with status=all: {str(e)}")
            return None
    
    def test_get_properties_default_published(self):
        """Test GET /api/properties (default) returns only published properties"""
        try:
            response = self.session.get(f"{self.backend_url}/properties")
            
            if response.status_code == 200:
                data = response.json()
                properties = data.get("properties", [])
                total = data.get("total", 0)
                
                # Check if all returned properties have status='published'
                non_published = [p for p in properties if p.get("status") != "published"]
                
                if not non_published:
                    self.log_result("Get Properties Default Published", True, f"Retrieved {len(properties)} published properties (total: {total})")
                else:
                    self.log_result("Get Properties Default Published", False, f"Found {len(non_published)} non-published properties in default query")
                
                return properties
            else:
                self.log_result("Get Properties Default Published", False, f"Failed to get properties: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get Properties Default Published", False, f"Error getting default properties: {str(e)}")
            return None
    
    def test_create_lead(self, property_id):
        """Test POST /api/leads - Create lead (Request Tour)"""
        try:
            lead_data = {
                "property_id": property_id,
                "name": "علی احمدی",
                "email": "ali.ahmadi@example.com",
                "phone": "09123456789",
                "message": "سلام، می‌خواهم برای بازدید این ملک وقت بگیرم. لطفاً با من تماس بگیرید."
            }
            
            response = self.session.post(
                f"{self.backend_url}/leads",
                json=lead_data
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                lead_id = data.get("id")
                self.log_result("Create Lead", True, f"Lead created successfully with ID: {lead_id}")
                return lead_id, data
            else:
                self.log_result("Create Lead", False, f"Failed to create lead: {response.status_code}", response.text)
                return None, None
                
        except Exception as e:
            self.log_result("Create Lead", False, f"Error creating lead: {str(e)}")
            return None, None
    
    def test_add_to_favorites(self, token, property_id):
        """Test POST /api/favorites - Add property to favorites"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.post(
                f"{self.backend_url}/favorites?property_id={property_id}",
                headers=headers
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                self.log_result("Add to Favorites", True, f"Property added to favorites successfully")
                return data
            else:
                self.log_result("Add to Favorites", False, f"Failed to add to favorites: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Add to Favorites", False, f"Error adding to favorites: {str(e)}")
            return None
    
    def test_add_to_favorites_unauthorized(self, property_id):
        """Test POST /api/favorites without authentication (should fail)"""
        try:
            response = self.session.post(f"{self.backend_url}/favorites?property_id={property_id}")
            
            if response.status_code in [401, 403]:
                self.log_result("Add to Favorites Unauthorized", True, f"Correctly rejected unauthorized request ({response.status_code})")
                return True
            else:
                self.log_result("Add to Favorites Unauthorized", False, f"Should reject unauthorized request but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Add to Favorites Unauthorized", False, f"Error testing unauthorized favorites: {str(e)}")
            return False

    # ==================== COMPREHENSIVE FAVORITES API TESTS ====================
    
    def test_get_favorites(self, token):
        """Test GET /api/favorites - Get user's favorites"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.get(
                f"{self.backend_url}/favorites",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                properties = data.get("properties", [])
                total = data.get("total", 0)
                self.log_result("Get Favorites", True, f"Retrieved {len(properties)} favorite properties (total: {total})")
                return properties
            else:
                self.log_result("Get Favorites", False, f"Failed to get favorites: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get Favorites", False, f"Error getting favorites: {str(e)}")
            return None
    
    def test_remove_from_favorites(self, token, property_id):
        """Test DELETE /api/favorites/{property_id} - Remove property from favorites"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.delete(
                f"{self.backend_url}/favorites/{property_id}",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("Remove from Favorites", True, f"Property removed from favorites successfully")
                return data
            else:
                self.log_result("Remove from Favorites", False, f"Failed to remove from favorites: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Remove from Favorites", False, f"Error removing from favorites: {str(e)}")
            return None
    
    def test_add_duplicate_favorite(self, token, property_id):
        """Test adding the same property to favorites twice (should handle duplicates)"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            # First addition
            response1 = self.session.post(
                f"{self.backend_url}/favorites?property_id={property_id}",
                headers=headers
            )
            
            # Second addition (duplicate)
            response2 = self.session.post(
                f"{self.backend_url}/favorites?property_id={property_id}",
                headers=headers
            )
            
            if response1.status_code in [200, 201] and response2.status_code == 400:
                self.log_result("Add Duplicate Favorite", True, f"First addition successful, duplicate correctly rejected with 400")
                return True
            elif response1.status_code in [200, 201] and response2.status_code in [200, 201]:
                self.log_result("Add Duplicate Favorite", False, f"Duplicate addition should be rejected but was accepted")
                return False
            else:
                self.log_result("Add Duplicate Favorite", False, f"First addition failed: {response1.status_code}, Second: {response2.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Add Duplicate Favorite", False, f"Error testing duplicate favorites: {str(e)}")
            return False
    
    def test_get_favorites_unauthorized(self):
        """Test GET /api/favorites without authentication (should fail)"""
        try:
            response = self.session.get(f"{self.backend_url}/favorites")
            
            if response.status_code in [401, 403]:
                self.log_result("Get Favorites Unauthorized", True, f"Correctly rejected unauthorized request ({response.status_code})")
                return True
            else:
                self.log_result("Get Favorites Unauthorized", False, f"Should reject unauthorized request but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Get Favorites Unauthorized", False, f"Error testing unauthorized get favorites: {str(e)}")
            return False
    
    def test_remove_favorites_unauthorized(self, property_id):
        """Test DELETE /api/favorites/{property_id} without authentication (should fail)"""
        try:
            response = self.session.delete(f"{self.backend_url}/favorites/{property_id}")
            
            if response.status_code in [401, 403]:
                self.log_result("Remove Favorites Unauthorized", True, f"Correctly rejected unauthorized request ({response.status_code})")
                return True
            else:
                self.log_result("Remove Favorites Unauthorized", False, f"Should reject unauthorized request but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Remove Favorites Unauthorized", False, f"Error testing unauthorized remove favorites: {str(e)}")
            return False
    
    # ==================== PROPERTY DELETION TESTS ====================
    
    def test_delete_property_by_owner(self, token, property_id):
        """Test DELETE /api/properties/{property_id} by property owner"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.delete(
                f"{self.backend_url}/properties/{property_id}",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                message = data.get("message", "")
                self.log_result("Delete Property by Owner", True, f"Property deleted successfully: {message}")
                return True
            else:
                self.log_result("Delete Property by Owner", False, f"Failed to delete property: {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_result("Delete Property by Owner", False, f"Error deleting property: {str(e)}")
            return False
    
    def test_delete_property_by_different_user(self, token, property_id):
        """Test DELETE /api/properties/{property_id} by different user (should fail with 403)"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.delete(
                f"{self.backend_url}/properties/{property_id}",
                headers=headers
            )
            
            if response.status_code == 403:
                self.log_result("Delete Property by Different User", True, "Correctly rejected unauthorized deletion (403)")
                return True
            else:
                self.log_result("Delete Property by Different User", False, f"Should reject unauthorized deletion but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Delete Property by Different User", False, f"Error testing unauthorized deletion: {str(e)}")
            return False
    
    def test_delete_property_by_admin(self, admin_token, property_id):
        """Test DELETE /api/properties/{property_id} by admin (should succeed)"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            response = self.session.delete(
                f"{self.backend_url}/properties/{property_id}",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                message = data.get("message", "")
                self.log_result("Delete Property by Admin", True, f"Admin successfully deleted property: {message}")
                return True
            else:
                self.log_result("Delete Property by Admin", False, f"Admin failed to delete property: {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_result("Delete Property by Admin", False, f"Error with admin deletion: {str(e)}")
            return False
    
    def test_get_deleted_property(self, property_id):
        """Test GET /api/properties/{property_id} for deleted property (should return 404)"""
        try:
            response = self.session.get(f"{self.backend_url}/properties/{property_id}")
            
            if response.status_code == 404:
                self.log_result("Get Deleted Property", True, "Correctly returned 404 for deleted property")
                return True
            else:
                self.log_result("Get Deleted Property", False, f"Should return 404 for deleted property but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Get Deleted Property", False, f"Error checking deleted property: {str(e)}")
            return False
    
    def test_delete_nonexistent_property(self, token):
        """Test DELETE /api/properties/{property_id} for non-existent property (should return 404)"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            fake_property_id = f"nonexistent_{uuid.uuid4().hex[:8]}"
            
            response = self.session.delete(
                f"{self.backend_url}/properties/{fake_property_id}",
                headers=headers
            )
            
            if response.status_code == 404:
                self.log_result("Delete Nonexistent Property", True, "Correctly returned 404 for non-existent property")
                return True
            else:
                self.log_result("Delete Nonexistent Property", False, f"Should return 404 for non-existent property but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Delete Nonexistent Property", False, f"Error testing non-existent property deletion: {str(e)}")
            return False
    
    def test_delete_property_unauthorized(self, property_id):
        """Test DELETE /api/properties/{property_id} without authentication (should fail)"""
        try:
            response = self.session.delete(f"{self.backend_url}/properties/{property_id}")
            
            if response.status_code in [401, 403]:
                self.log_result("Delete Property Unauthorized", True, f"Correctly rejected unauthenticated deletion ({response.status_code})")
                return True
            else:
                self.log_result("Delete Property Unauthorized", False, f"Should reject unauthenticated deletion but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Delete Property Unauthorized", False, f"Error testing unauthorized deletion: {str(e)}")
            return False
    
    def run_comprehensive_property_deletion_tests(self):
        """Run comprehensive property deletion tests as requested in Persian"""
        print("🚀 Starting Comprehensive Property Deletion Tests...")
        print("=" * 60)
        
        # Step 1: Register test users
        print("\n📝 Step 1: User Registration")
        self.agent_token, self.agent_id = self.register_test_user("agent")
        self.admin_token, self.admin_id = self.register_test_user("admin")
        user2_token, user2_id = self.register_test_user("agent")  # Second agent for cross-user test
        
        if not self.agent_token or not self.admin_token or not user2_token:
            print("❌ Cannot proceed without valid users")
            return False
        
        # Test 1: ایجاد یک ملک تست
        print("\n🏠 Test 1: ایجاد یک ملک تست")
        property_data = {
            "title": "ملک تست برای حذف",
            "description": "این ملک برای تست حذف است",
            "property_type": "apartment",
            "listing_type": "sale",
            "price": 1000000,
            "area": 100,
            "bedrooms": 2,
            "bathrooms": 1,
            "parking": 1,
            "city": "تهران",
            "address": "آدرس تست",
            "amenities": [],
            "extra_fields": {}
        }
        
        test_property_id, test_property_data = self.create_property(self.agent_token, property_data)
        
        if not test_property_id:
            print("❌ Cannot proceed without creating a test property")
            return False
        
        # Test 2: حذف ملک توسط صاحب آن
        print("\n🗑️ Test 2: حذف ملک توسط صاحب آن")
        deletion_success = self.test_delete_property_by_owner(self.agent_token, test_property_id)
        
        # Test 3: بررسی که ملک حذف شده
        if deletion_success:
            print("\n🔍 Test 3: بررسی که ملک حذف شده")
            self.test_get_deleted_property(test_property_id)
        
        # Create another property for cross-user deletion test
        print("\n🏠 Creating Second Property for Cross-User Test")
        user1_property_id, _ = self.create_property(self.agent_token, {
            **property_data,
            "title": "ملک تست برای حذف توسط کاربر دیگر"
        })
        
        if user1_property_id:
            # Test 4: حذف ملک توسط کاربر دیگر (نباید بتواند)
            print("\n🚫 Test 4: حذف ملک توسط کاربر دیگر (نباید بتواند)")
            self.test_delete_property_by_different_user(user2_token, user1_property_id)
            
            # Test 5: حذف ملک توسط admin
            print("\n👑 Test 5: حذف ملک توسط admin")
            admin_deletion_success = self.test_delete_property_by_admin(self.admin_token, user1_property_id)
            
            # Verify admin deletion worked
            if admin_deletion_success:
                print("\n🔍 Verifying Admin Deletion")
                self.test_get_deleted_property(user1_property_id)
        
        # Additional Tests
        print("\n❌ Additional Test: Delete Non-existent Property")
        self.test_delete_nonexistent_property(self.agent_token)
        
        print("\n🔒 Additional Test: Delete Property Without Authentication")
        # Create one more property for unauthorized test
        unauthorized_test_property_id, _ = self.create_property(self.agent_token, {
            **property_data,
            "title": "ملک تست برای حذف بدون احراز هویت"
        })
        
        if unauthorized_test_property_id:
            self.test_delete_property_unauthorized(unauthorized_test_property_id)
        
        return True

    # ==================== LOGIN & USER CREATION TESTS ====================
    
    def test_admin_create_agent_user(self, admin_token):
        """Test 1: Create agent user by admin - POST /api/admin/users"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            # Create unique test data
            unique_id = uuid.uuid4().hex[:8]
            user_data = {
                "username": f"test_agent_{unique_id}",
                "email": f"agent{unique_id}@test.com",
                "password": "password123",
                "full_name": "Agent Test",
                "role": "agent",
                "phone": "09123456789",
                "language": "fa"
            }
            
            response = self.session.post(
                f"{self.backend_url}/admin/users",
                json=user_data,
                headers=headers
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                user_id = data.get("id")
                username = data.get("username")
                role = data.get("role")
                is_active = data.get("is_active", True)
                
                self.log_result("Admin Create Agent User", True, f"Agent user created successfully - ID: {user_id}, Username: {username}, Role: {role}, Active: {is_active}")
                return user_data, data
            else:
                self.log_result("Admin Create Agent User", False, f"Failed to create agent user: {response.status_code}", response.text)
                return None, None
                
        except Exception as e:
            self.log_result("Admin Create Agent User", False, f"Error creating agent user: {str(e)}")
            return None, None
    
    def test_login_with_created_user(self, username, password):
        """Test 2: Login with newly created user - POST /api/auth/login"""
        try:
            login_data = {
                "username": username,
                "password": password
            }
            
            response = self.session.post(
                f"{self.backend_url}/auth/login",
                json=login_data
            )
            
            if response.status_code == 200:
                data = response.json()
                token = data.get("access_token")
                user_data = data.get("user", {})
                user_id = user_data.get("id")
                user_role = user_data.get("role")
                
                self.log_result("Login with Created User", True, f"Login successful - Token received, User ID: {user_id}, Role: {user_role}")
                return token, user_data
            else:
                self.log_result("Login with Created User", False, f"Login failed: {response.status_code}", response.text)
                return None, None
                
        except Exception as e:
            self.log_result("Login with Created User", False, f"Error during login: {str(e)}")
            return None, None
    
    def test_check_user_is_active(self, admin_token, username):
        """Test 3: Check is_active status - GET /api/admin/users"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            # Get users with search filter
            response = self.session.get(
                f"{self.backend_url}/admin/users?search={username}",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                users = data.get("users", [])
                
                # Find the specific user
                target_user = None
                for user in users:
                    if user.get("username") == username:
                        target_user = user
                        break
                
                if target_user:
                    is_active = target_user.get("is_active", False)
                    user_id = target_user.get("id")
                    role = target_user.get("role")
                    
                    self.log_result("Check User is_active", True, f"User found - ID: {user_id}, Username: {username}, Role: {role}, is_active: {is_active}")
                    return target_user
                else:
                    self.log_result("Check User is_active", False, f"User {username} not found in admin users list")
                    return None
            else:
                self.log_result("Check User is_active", False, f"Failed to get users: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Check User is_active", False, f"Error checking user status: {str(e)}")
            return None
    
    def test_login_with_wrong_password(self, username):
        """Test 4: Login with wrong password - should return 401"""
        try:
            login_data = {
                "username": username,
                "password": "wrong_password"
            }
            
            response = self.session.post(
                f"{self.backend_url}/auth/login",
                json=login_data
            )
            
            if response.status_code == 401:
                self.log_result("Login with Wrong Password", True, "Correctly rejected login with wrong password (401)")
                return True
            else:
                self.log_result("Login with Wrong Password", False, f"Should return 401 for wrong password but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Login with Wrong Password", False, f"Error testing wrong password: {str(e)}")
            return False
    
    def test_get_auth_me(self, token):
        """Test 5: Get /auth/me with token"""
        try:
            headers = {"Authorization": f"Bearer {token}"}
            
            response = self.session.get(
                f"{self.backend_url}/auth/me",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                user_id = data.get("id")
                username = data.get("username")
                role = data.get("role")
                email = data.get("email")
                full_name = data.get("full_name")
                is_active = data.get("is_active")
                
                self.log_result("Get Auth Me", True, f"User data retrieved - ID: {user_id}, Username: {username}, Role: {role}, Email: {email}, Full Name: {full_name}, Active: {is_active}")
                return data
            else:
                self.log_result("Get Auth Me", False, f"Failed to get user data: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get Auth Me", False, f"Error getting user data: {str(e)}")
            return None
    
    def run_login_user_creation_tests(self):
        """Run comprehensive login and user creation tests as requested"""
        print("🚀 Starting Login & User Creation Tests...")
        print("=" * 60)
        
        # Step 1: Register admin user
        print("\n📝 Step 1: Admin User Registration")
        self.admin_token, self.admin_id = self.register_test_user("admin")
        
        if not self.admin_token:
            print("❌ Cannot proceed without admin user")
            return False
        
        # Test 1: Create agent user by admin
        print("\n👤 Test 1: Create Agent User by Admin")
        user_creation_data, created_user = self.test_admin_create_agent_user(self.admin_token)
        
        if not user_creation_data or not created_user:
            print("❌ Cannot proceed without creating agent user")
            return False
        
        created_username = user_creation_data["username"]
        created_password = user_creation_data["password"]
        created_email = user_creation_data["email"]
        
        # Test 2: Login with newly created user
        print("\n🔐 Test 2: Login with Newly Created User")
        agent_token, agent_user_data = self.test_login_with_created_user(created_username, created_password)
        
        # Test 3: Check is_active status
        print("\n✅ Test 3: Check User is_active Status")
        user_status = self.test_check_user_is_active(self.admin_token, created_username)
        
        # Test 4: Login with wrong password
        print("\n❌ Test 4: Login with Wrong Password")
        self.test_login_with_wrong_password(created_username)
        
        # Test 5: Get /auth/me with token
        if agent_token:
            print("\n👤 Test 5: Get User Info with Token")
            user_info = self.test_get_auth_me(agent_token)
            
            # Verify the user info matches what we created
            if user_info:
                if (user_info.get("username") == created_username and 
                    user_info.get("role") == "agent" and
                    user_info.get("email") == created_email):
                    self.log_result("User Info Verification", True, "User info from /auth/me matches created user data")
                else:
                    self.log_result("User Info Verification", False, f"User info mismatch - Expected: {created_username}/agent/{created_email}, Got: {user_info.get('username')}/{user_info.get('role')}/{user_info.get('email')}")
        
        return True

    # ==================== SMS SETTINGS TESTS ====================
    
    def test_get_sms_settings_empty(self, admin_token):
        """Test GET /api/admin/sms-settings when no settings exist"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            response = self.session.get(
                f"{self.backend_url}/admin/sms-settings",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                expected_fields = ["kavenegar_api_key", "kavenegar_sender_line", "sms_enabled", "test_phone_number"]
                
                # Check if all expected fields are present
                missing_fields = [field for field in expected_fields if field not in data]
                
                if not missing_fields:
                    # Check default values
                    if (data.get("kavenegar_api_key") is None and 
                        data.get("kavenegar_sender_line") is None and 
                        data.get("sms_enabled") == False):
                        self.log_result("Get SMS Settings (Empty)", True, f"Default empty settings returned correctly with all required fields")
                        return data
                    else:
                        self.log_result("Get SMS Settings (Empty)", False, f"Default values incorrect: {data}")
                        return None
                else:
                    self.log_result("Get SMS Settings (Empty)", False, f"Missing required fields: {missing_fields}")
                    return None
            else:
                self.log_result("Get SMS Settings (Empty)", False, f"Failed to get SMS settings: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get SMS Settings (Empty)", False, f"Error getting SMS settings: {str(e)}")
            return None
    
    def test_save_sms_settings(self, admin_token):
        """Test POST /api/admin/sms-settings - Save SMS settings with test data"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            # Test data as specified in the review request
            settings_data = {
                "kavenegar_api_key": "test_api_key_123456789",
                "kavenegar_sender_line": "10004346",
                "sms_enabled": True,
                "test_phone_number": "09121234567"
            }
            
            response = self.session.post(
                f"{self.backend_url}/admin/sms-settings",
                json=settings_data,
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify settings are saved correctly
                if (data.get("kavenegar_sender_line") == "10004346" and
                    data.get("sms_enabled") == True and
                    data.get("test_phone_number") == "09121234567"):
                    
                    # Check if API key is masked in response
                    api_key = data.get("kavenegar_api_key", "")
                    if api_key.startswith("*") and api_key.endswith("789"):
                        self.log_result("Save SMS Settings", True, f"SMS settings saved successfully with masked API key: {api_key}")
                        return data
                    else:
                        self.log_result("Save SMS Settings", False, f"API key not properly masked in response: {api_key}")
                        return None
                else:
                    self.log_result("Save SMS Settings", False, f"Settings not saved correctly: {data}")
                    return None
            else:
                self.log_result("Save SMS Settings", False, f"Failed to save SMS settings: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Save SMS Settings", False, f"Error saving SMS settings: {str(e)}")
            return None
    
    def test_sms_test_endpoint(self, admin_token):
        """Test POST /api/admin/sms-settings/test - Test SMS sending functionality"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            response = self.session.post(
                f"{self.backend_url}/admin/sms-settings/test",
                headers=headers
            )
            
            # Since we're using test API credentials, we expect this to fail with proper error message
            if response.status_code == 400:
                data = response.json()
                error_detail = data.get("detail", "")
                
                # Check if error handling works correctly
                if "SMS test failed" in error_detail or "API" in error_detail:
                    self.log_result("SMS Test Endpoint", True, f"SMS test correctly failed with test credentials: {error_detail}")
                    return True
                else:
                    self.log_result("SMS Test Endpoint", False, f"Unexpected error message: {error_detail}")
                    return False
            elif response.status_code == 200:
                # If somehow it succeeds (shouldn't with test credentials)
                data = response.json()
                self.log_result("SMS Test Endpoint", True, f"SMS test unexpectedly succeeded: {data}")
                return True
            else:
                self.log_result("SMS Test Endpoint", False, f"Unexpected response code: {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_result("SMS Test Endpoint", False, f"Error testing SMS endpoint: {str(e)}")
            return False
    
    def test_sms_settings_without_auth(self):
        """Test SMS endpoints without authentication (should return 403)"""
        try:
            # Test GET without auth
            response = self.session.get(f"{self.backend_url}/admin/sms-settings")
            
            if response.status_code in [401, 403]:
                self.log_result("SMS Settings Without Auth (GET)", True, f"Correctly rejected unauthenticated request ({response.status_code})")
            else:
                self.log_result("SMS Settings Without Auth (GET)", False, f"Should reject unauthenticated request but got: {response.status_code}")
            
            # Test POST without auth
            settings_data = {
                "kavenegar_api_key": "test_key",
                "sms_enabled": True
            }
            
            response = self.session.post(
                f"{self.backend_url}/admin/sms-settings",
                json=settings_data
            )
            
            if response.status_code in [401, 403]:
                self.log_result("SMS Settings Without Auth (POST)", True, f"Correctly rejected unauthenticated request ({response.status_code})")
            else:
                self.log_result("SMS Settings Without Auth (POST)", False, f"Should reject unauthenticated request but got: {response.status_code}")
            
            # Test SMS test without auth
            response = self.session.post(f"{self.backend_url}/admin/sms-settings/test")
            
            if response.status_code in [401, 403]:
                self.log_result("SMS Test Without Auth", True, f"Correctly rejected unauthenticated request ({response.status_code})")
                return True
            else:
                self.log_result("SMS Test Without Auth", False, f"Should reject unauthenticated request but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("SMS Settings Without Auth", False, f"Error testing unauthorized access: {str(e)}")
            return False
    
    def test_sms_settings_non_admin(self, regular_token):
        """Test SMS endpoints with non-admin user (should return 403)"""
        try:
            headers = {"Authorization": f"Bearer {regular_token}"}
            
            # Test GET with non-admin
            response = self.session.get(
                f"{self.backend_url}/admin/sms-settings",
                headers=headers
            )
            
            if response.status_code == 403:
                self.log_result("SMS Settings Non-Admin (GET)", True, "Correctly rejected non-admin request (403)")
            else:
                self.log_result("SMS Settings Non-Admin (GET)", False, f"Should reject non-admin request but got: {response.status_code}")
            
            # Test POST with non-admin
            settings_data = {
                "kavenegar_api_key": "test_key",
                "sms_enabled": True
            }
            
            response = self.session.post(
                f"{self.backend_url}/admin/sms-settings",
                json=settings_data,
                headers=headers
            )
            
            if response.status_code == 403:
                self.log_result("SMS Settings Non-Admin (POST)", True, "Correctly rejected non-admin request (403)")
            else:
                self.log_result("SMS Settings Non-Admin (POST)", False, f"Should reject non-admin request but got: {response.status_code}")
            
            # Test SMS test with non-admin
            response = self.session.post(
                f"{self.backend_url}/admin/sms-settings/test",
                headers=headers
            )
            
            if response.status_code == 403:
                self.log_result("SMS Test Non-Admin", True, "Correctly rejected non-admin request (403)")
                return True
            else:
                self.log_result("SMS Test Non-Admin", False, f"Should reject non-admin request but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("SMS Settings Non-Admin", False, f"Error testing non-admin access: {str(e)}")
            return False
    
    def test_sms_test_without_settings(self, admin_token):
        """Test SMS test endpoint without saving settings first (should return 400)"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            response = self.session.post(
                f"{self.backend_url}/admin/sms-settings/test",
                headers=headers
            )
            
            if response.status_code == 400:
                data = response.json()
                error_detail = data.get("detail", "")
                
                if "not configured" in error_detail or "not set" in error_detail:
                    self.log_result("SMS Test Without Settings", True, f"Correctly rejected test without settings: {error_detail}")
                    return True
                else:
                    self.log_result("SMS Test Without Settings", False, f"Wrong error message: {error_detail}")
                    return False
            else:
                self.log_result("SMS Test Without Settings", False, f"Should return 400 for missing settings but got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("SMS Test Without Settings", False, f"Error testing SMS without settings: {str(e)}")
            return False
    
    def test_sms_test_without_phone_number(self, admin_token):
        """Test SMS test endpoint without test_phone_number (should return 400)"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            # Save settings without test_phone_number
            settings_data = {
                "kavenegar_api_key": "test_api_key_123456789",
                "kavenegar_sender_line": "10004346",
                "sms_enabled": True
                # Missing test_phone_number
            }
            
            # First save settings without phone number
            save_response = self.session.post(
                f"{self.backend_url}/admin/sms-settings",
                json=settings_data,
                headers=headers
            )
            
            if save_response.status_code == 200:
                # Now try to test SMS
                response = self.session.post(
                    f"{self.backend_url}/admin/sms-settings/test",
                    headers=headers
                )
                
                if response.status_code == 400:
                    data = response.json()
                    error_detail = data.get("detail", "")
                    
                    if "phone number" in error_detail.lower():
                        self.log_result("SMS Test Without Phone Number", True, f"Correctly rejected test without phone number: {error_detail}")
                        return True
                    else:
                        self.log_result("SMS Test Without Phone Number", False, f"Wrong error message: {error_detail}")
                        return False
                else:
                    self.log_result("SMS Test Without Phone Number", False, f"Should return 400 for missing phone number but got: {response.status_code}")
                    return False
            else:
                self.log_result("SMS Test Without Phone Number", False, f"Failed to save settings for test: {save_response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("SMS Test Without Phone Number", False, f"Error testing SMS without phone number: {str(e)}")
            return False
    
    def run_comprehensive_sms_tests(self):
        """Run comprehensive SMS functionality tests as requested in the review"""
        print("🚀 Starting Comprehensive SMS Functionality Tests...")
        print("=" * 60)
        
        # Step 1: Register test users
        print("\n📝 Step 1: User Registration")
        self.admin_token, self.admin_id = self.register_test_user("admin")
        self.regular_user_token, self.regular_user_id = self.register_test_user("user")
        
        if not self.admin_token or not self.regular_user_token:
            print("❌ Cannot proceed without valid users")
            return False
        
        # Test 1: SMS Settings Retrieval (GET /api/admin/sms-settings)
        print("\n📱 Test 1: SMS Settings Retrieval (Empty Database)")
        empty_settings = self.test_get_sms_settings_empty(self.admin_token)
        
        # Test 2: SMS Settings Save (POST /api/admin/sms-settings)
        print("\n💾 Test 2: SMS Settings Save")
        saved_settings = self.test_save_sms_settings(self.admin_token)
        
        # Test 3: SMS Test Endpoint (POST /api/admin/sms-settings/test)
        if saved_settings:
            print("\n🧪 Test 3: SMS Test Endpoint")
            self.test_sms_test_endpoint(self.admin_token)
        
        # Test 4: Edge Cases - Authentication
        print("\n🔒 Test 4: Edge Cases - Authentication")
        self.test_sms_settings_without_auth()
        
        # Test 5: Edge Cases - Non-Admin User
        print("\n🚫 Test 5: Edge Cases - Non-Admin User")
        self.test_sms_settings_non_admin(self.regular_user_token)
        
        # Test 6: Edge Cases - SMS Test Without Settings
        print("\n❌ Test 6: Edge Cases - SMS Test Without Settings")
        # First, we need to clear settings or test with fresh admin user
        fresh_admin_token, _ = self.register_test_user("admin")
        if fresh_admin_token:
            self.test_sms_test_without_settings(fresh_admin_token)
        
        # Test 7: Edge Cases - SMS Test Without Phone Number
        print("\n📞 Test 7: Edge Cases - SMS Test Without Phone Number")
        self.test_sms_test_without_phone_number(self.admin_token)
        
        return True

    def run_comprehensive_favorites_tests(self):
        """Run comprehensive favorites API tests as requested in the review"""
        print("🚀 Starting Comprehensive Favorites API Tests...")
        print("=" * 60)
        
        # Step 1: Register test users
        print("\n📝 Step 1: User Registration")
        self.regular_user_token, self.regular_user_id = self.register_test_user("user")
        self.agent_token, self.agent_id = self.register_test_user("agent")
        
        if not self.regular_user_token or not self.agent_token:
            print("❌ Cannot proceed without valid users")
            return False
        
        # Step 2: Create a test property
        print("\n🏠 Step 2: Create Test Property")
        property_data = {
            "title": "آپارتمان تست برای علاقه‌مندی",
            "description": "این ملک برای تست API علاقه‌مندی ایجاد شده",
            "property_type": "apartment",
            "listing_type": "sale",
            "price": 1500000,
            "area": 85,
            "bedrooms": 2,
            "bathrooms": 1,
            "parking": 1,
            "city": "تهران",
            "address": "آدرس تست",
            "amenities": [],
            "extra_fields": {}
        }
        
        test_property_id, _ = self.create_property(self.agent_token, property_data)
        
        if not test_property_id:
            print("❌ Cannot proceed without creating a test property")
            return False
        
        # Test 1: Add to Favorites (با authentication)
        print("\n❤️ Test 1: Add to Favorites (با authentication)")
        favorite_result = self.test_add_to_favorites(self.regular_user_token, test_property_id)
        
        # Test 2: Get Favorites (با authentication)
        print("\n📋 Test 2: Get Favorites (با authentication)")
        favorites_list = self.test_get_favorites(self.regular_user_token)
        
        # Verify the added property is in favorites
        if favorites_list and any(prop.get("id") == test_property_id for prop in favorites_list):
            self.log_result("Verify Property in Favorites", True, f"Added property found in favorites list")
        elif favorites_list is not None:
            self.log_result("Verify Property in Favorites", False, f"Added property not found in favorites list")
        
        # Test 3: Remove from Favorites (با authentication)
        print("\n💔 Test 3: Remove from Favorites (با authentication)")
        remove_result = self.test_remove_from_favorites(self.regular_user_token, test_property_id)
        
        # Verify the property is removed from favorites
        if remove_result:
            updated_favorites = self.test_get_favorites(self.regular_user_token)
            if updated_favorites is not None and not any(prop.get("id") == test_property_id for prop in updated_favorites):
                self.log_result("Verify Property Removed from Favorites", True, f"Property successfully removed from favorites")
            else:
                self.log_result("Verify Property Removed from Favorites", False, f"Property still in favorites after removal")
        
        # Test 4: Add Favorite Without Auth
        print("\n🔒 Test 4: Add Favorite Without Auth")
        self.test_add_to_favorites_unauthorized(test_property_id)
        
        # Test 5: Get Favorites Without Auth
        print("\n🔒 Test 5: Get Favorites Without Auth")
        self.test_get_favorites_unauthorized()
        
        # Test 6: Remove Favorites Without Auth
        print("\n🔒 Test 6: Remove Favorites Without Auth")
        self.test_remove_favorites_unauthorized(test_property_id)
        
        # Test 7: Duplicate Favorite
        print("\n🔄 Test 7: Duplicate Favorite")
        self.test_add_duplicate_favorite(self.regular_user_token, test_property_id)
        
        # Test 8: Get Properties Endpoint
        print("\n🏠 Test 8: Get Properties Endpoint")
        properties_result = self.test_get_properties_status_all()
        
        if properties_result:
            self.log_result("Get Properties Endpoint", True, f"Properties endpoint working correctly, returned {len(properties_result)} properties")
        else:
            self.log_result("Get Properties Endpoint", False, "Properties endpoint failed")
        
        return True
    
    # ==================== PHASE 2 TESTS: MAP SETTINGS API ====================
    
    def test_get_public_map_settings(self):
        """Test GET /api/map-settings - Get default map settings (public endpoint)"""
        try:
            response = self.session.get(f"{self.backend_url}/map-settings")
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify required fields are present
                required_fields = ["default_map", "neshan_enabled", "default_center_lat", "default_center_lng", "default_zoom"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if not missing_fields:
                    self.log_result("Get Public Map Settings", True, f"Retrieved map settings successfully with all required fields")
                    
                    # Verify default values
                    if (data.get("default_center_lat") == 35.6892 and 
                        data.get("default_center_lng") == 51.3890 and
                        data.get("default_zoom") == 13):
                        self.log_result("Map Settings Default Values", True, "Default Tehran coordinates and zoom level correct")
                    else:
                        self.log_result("Map Settings Default Values", False, f"Default values incorrect: lat={data.get('default_center_lat')}, lng={data.get('default_center_lng')}, zoom={data.get('default_zoom')}")
                    
                    return data
                else:
                    self.log_result("Get Public Map Settings", False, f"Missing required fields: {', '.join(missing_fields)}")
                    return None
            else:
                self.log_result("Get Public Map Settings", False, f"Failed to get map settings: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get Public Map Settings", False, f"Error getting public map settings: {str(e)}")
            return None
    
    def test_get_admin_map_settings(self, admin_token):
        """Test GET /api/admin/map-settings - Get admin map settings (with authentication)"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            response = self.session.get(f"{self.backend_url}/admin/map-settings", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify required fields are present (admin should see all fields including API keys)
                required_fields = ["id", "default_map", "neshan_enabled", "default_center_lat", "default_center_lng", "default_zoom", "created_at", "updated_at"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if not missing_fields:
                    self.log_result("Get Admin Map Settings", True, f"Retrieved admin map settings successfully with all required fields")
                    return data
                else:
                    self.log_result("Get Admin Map Settings", False, f"Missing required fields: {', '.join(missing_fields)}")
                    return None
            else:
                self.log_result("Get Admin Map Settings", False, f"Failed to get admin map settings: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Get Admin Map Settings", False, f"Error getting admin map settings: {str(e)}")
            return None
    
    def test_update_admin_map_settings(self, admin_token):
        """Test PUT /api/admin/map-settings - Update map settings (admin only)"""
        try:
            headers = {"Authorization": f"Bearer {admin_token}"}
            
            # Test data as specified in the review request
            update_data = {
                "default_map": "neshan",
                "neshan_enabled": True,
                "neshan_api_key": "test_key_123",
                "default_center_lat": 35.6892,
                "default_center_lng": 51.3890,
                "default_zoom": 13
            }
            
            response = self.session.put(
                f"{self.backend_url}/admin/map-settings",
                json=update_data,
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify the update was successful
                if (data.get("default_map") == "neshan" and 
                    data.get("neshan_enabled") == True and
                    data.get("neshan_api_key") == "test_key_123"):
                    self.log_result("Update Admin Map Settings", True, "Map settings updated successfully with correct values")
                    return data
                else:
                    self.log_result("Update Admin Map Settings", False, f"Update values incorrect: default_map={data.get('default_map')}, neshan_enabled={data.get('neshan_enabled')}")
                    return None
            else:
                self.log_result("Update Admin Map Settings", False, f"Failed to update map settings: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Update Admin Map Settings", False, f"Error updating admin map settings: {str(e)}")
            return None
    
    def test_admin_map_settings_unauthorized(self):
        """Test admin map settings endpoints without authentication"""
        try:
            # Test GET without token
            response = self.session.get(f"{self.backend_url}/admin/map-settings")
            
            if response.status_code in [401, 403]:
                self.log_result("Admin Map Settings Unauthorized (GET)", True, f"Correctly rejected unauthenticated request ({response.status_code})")
            else:
                self.log_result("Admin Map Settings Unauthorized (GET)", False, f"Should reject unauthenticated request but got: {response.status_code}")
            
            # Test PUT without token
            update_data = {"default_map": "neshan"}
            response = self.session.put(f"{self.backend_url}/admin/map-settings", json=update_data)
            
            if response.status_code in [401, 403]:
                self.log_result("Admin Map Settings Unauthorized (PUT)", True, f"Correctly rejected unauthenticated request ({response.status_code})")
            else:
                self.log_result("Admin Map Settings Unauthorized (PUT)", False, f"Should reject unauthenticated request but got: {response.status_code}")
                
        except Exception as e:
            self.log_result("Admin Map Settings Unauthorized", False, f"Error testing unauthorized map settings access: {str(e)}")
    
    def test_admin_map_settings_non_admin(self, regular_token):
        """Test admin map settings endpoints with non-admin user"""
        try:
            headers = {"Authorization": f"Bearer {regular_token}"}
            
            # Test GET with non-admin token
            response = self.session.get(f"{self.backend_url}/admin/map-settings", headers=headers)
            
            if response.status_code == 403:
                self.log_result("Admin Map Settings Non-Admin (GET)", True, "Correctly rejected non-admin request (403)")
            else:
                self.log_result("Admin Map Settings Non-Admin (GET)", False, f"Should reject non-admin request but got: {response.status_code}")
            
            # Test PUT with non-admin token
            update_data = {"default_map": "neshan"}
            response = self.session.put(f"{self.backend_url}/admin/map-settings", json=update_data, headers=headers)
            
            if response.status_code == 403:
                self.log_result("Admin Map Settings Non-Admin (PUT)", True, "Correctly rejected non-admin request (403)")
            else:
                self.log_result("Admin Map Settings Non-Admin (PUT)", False, f"Should reject non-admin request but got: {response.status_code}")
                
        except Exception as e:
            self.log_result("Admin Map Settings Non-Admin", False, f"Error testing non-admin map settings access: {str(e)}")
    
    # ==================== PHASE 2 TESTS: SEARCH FIELDS WITH USE_IN ====================
    
    def test_search_fields_with_use_in(self):
        """Test GET /api/search-fields - Verify all fields have use_in field"""
        try:
            response = self.session.get(f"{self.backend_url}/search-fields")
            
            if response.status_code == 200:
                data = response.json()
                
                if not data:
                    self.log_result("Search Fields with use_in", False, "No search fields returned")
                    return None
                
                # Check if all fields have use_in
                fields_without_use_in = []
                fields_with_use_in = []
                
                for field in data:
                    field_name = field.get("name_en", "unknown")
                    if "use_in" not in field:
                        fields_without_use_in.append(field_name)
                    else:
                        fields_with_use_in.append(f"{field_name}({field['use_in']})")
                
                if not fields_without_use_in:
                    self.log_result("Search Fields with use_in", True, f"All {len(data)} fields have use_in field: {', '.join(fields_with_use_in)}")
                    
                    # Verify use_in values are valid
                    valid_use_in_values = ["search", "form", "both"]
                    invalid_use_in = []
                    
                    for field in data:
                        use_in_value = field.get("use_in")
                        if use_in_value not in valid_use_in_values:
                            invalid_use_in.append(f"{field.get('name_en')}({use_in_value})")
                    
                    if not invalid_use_in:
                        self.log_result("Search Fields use_in Values", True, f"All use_in values are valid (search/form/both)")
                    else:
                        self.log_result("Search Fields use_in Values", False, f"Invalid use_in values: {', '.join(invalid_use_in)}")
                    
                    return data
                else:
                    self.log_result("Search Fields with use_in", False, f"Fields missing use_in: {', '.join(fields_without_use_in)}")
                    return None
            else:
                self.log_result("Search Fields with use_in", False, f"Failed to get search fields: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Search Fields with use_in", False, f"Error getting search fields with use_in: {str(e)}")
            return None
    
    # ==================== PHASE 2 TESTS: PROPERTIES STATUS FILTER ====================
    
    def test_properties_status_all_phase2(self):
        """Test GET /api/properties?status=all - Phase 2 verification"""
        try:
            response = self.session.get(f"{self.backend_url}/properties?status=all")
            
            if response.status_code == 200:
                data = response.json()
                properties = data.get("properties", [])
                total = data.get("total", 0)
                
                # Get status distribution
                status_counts = {}
                for prop in properties:
                    status = prop.get("status", "unknown")
                    status_counts[status] = status_counts.get(status, 0) + 1
                
                status_summary = ", ".join([f"{status}: {count}" for status, count in status_counts.items()])
                
                self.log_result("Properties Status All (Phase 2)", True, f"Retrieved {len(properties)} properties with status=all (total: {total}). Status distribution: {status_summary}")
                return properties
            else:
                self.log_result("Properties Status All (Phase 2)", False, f"Failed to get properties: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_result("Properties Status All (Phase 2)", False, f"Error getting properties with status=all: {str(e)}")
            return None
    
    def run_phase1_tests(self):
        """Run Phase 1 specific tests as requested in the review"""
        print("🚀 Starting Phase 1 Backend API Tests...")
        print("=" * 60)
        
        # Step 1: Register test users
        print("\n📝 Step 1: User Registration")
        self.agent_token, self.agent_id = self.register_test_user("agent")
        self.regular_user_token, self.regular_user_id = self.register_test_user("user")
        
        if not self.agent_token or not self.regular_user_token:
            print("❌ Cannot proceed without valid users")
            return False
        
        # Test 1: Property Creation with Published Status
        print("\n🏠 Test 1: Property Creation with Published Status")
        property_id, property_data = self.test_property_status_published(self.agent_token)
        
        if not property_id:
            print("❌ Cannot proceed without creating a property")
            return False
        
        # Test 2: Get Properties with status='all'
        print("\n📋 Test 2: Get Properties with status='all'")
        all_properties = self.test_get_properties_status_all()
        
        # Test 3: Get Properties with default status (published only)
        print("\n📋 Test 3: Get Properties with default status (published only)")
        published_properties = self.test_get_properties_default_published()
        
        # Test 4: Create Lead (Request Tour)
        print("\n📞 Test 4: Create Lead (Request Tour)")
        lead_id, lead_data = self.test_create_lead(property_id)
        
        # Test 5: Add to Favorites (with authentication)
        print("\n❤️ Test 5: Add to Favorites (Authenticated)")
        favorite_data = self.test_add_to_favorites(self.regular_user_token, property_id)
        
        # Test 6: Add to Favorites (without authentication - should fail)
        print("\n🔒 Test 6: Add to Favorites (Unauthorized)")
        self.test_add_to_favorites_unauthorized(property_id)
        
        return True
    
    def run_phase2_tests(self):
        """Run Phase 2 specific tests as requested in the review"""
        print("🚀 Starting Phase 2 Backend API Tests...")
        print("=" * 60)
        
        # Step 1: Register test users
        print("\n📝 Step 1: User Registration")
        self.admin_token, self.admin_id = self.register_test_user("admin")
        self.regular_user_token, self.regular_user_id = self.register_test_user("user")
        
        if not self.admin_token or not self.regular_user_token:
            print("❌ Cannot proceed without valid users")
            return False
        
        # Test 1: Map Settings API - Get Default Settings
        print("\n🗺️ Test 1: Map Settings API - Get Default Settings")
        public_map_settings = self.test_get_public_map_settings()
        
        # Test 2: Admin Map Settings - Get (با authentication)
        print("\n🔐 Test 2: Admin Map Settings - Get (با authentication)")
        admin_map_settings = self.test_get_admin_map_settings(self.admin_token)
        
        # Test 3: Admin Map Settings - Update
        print("\n✏️ Test 3: Admin Map Settings - Update")
        updated_map_settings = self.test_update_admin_map_settings(self.admin_token)
        
        # Test 4: Admin Map Settings - Unauthorized Access
        print("\n🚫 Test 4: Admin Map Settings - Unauthorized Access")
        self.test_admin_map_settings_unauthorized()
        
        # Test 5: Admin Map Settings - Non-Admin Access
        print("\n🚫 Test 5: Admin Map Settings - Non-Admin Access")
        self.test_admin_map_settings_non_admin(self.regular_user_token)
        
        # Test 6: Search Fields with use_in
        print("\n🔍 Test 6: Search Fields with use_in")
        search_fields_with_use_in = self.test_search_fields_with_use_in()
        
        # Test 7: Properties Endpoint (بررسی status filter)
        print("\n🏠 Test 7: Properties Endpoint (بررسی status filter)")
        properties_status_all = self.test_properties_status_all_phase2()
        
        return True
    
    def run_public_search_fields_test(self):
        """Run tests for public search fields endpoint"""
        print("🚀 Starting Public Search Fields API Tests...")
        print("=" * 60)
        
        # Test 1: Get active search fields (public endpoint)
        print("\n📋 Test 1: Get Active Search Fields (Public Endpoint)")
        active_fields = self.get_active_search_fields()
        
        if active_fields is None:
            print("❌ Cannot proceed without being able to get active search fields")
            return False
        
        # Test 2: Verify default fields are present
        print("\n🔍 Test 2: Verify Default Fields")
        self.verify_default_fields(active_fields)
        
        # Test 3: Verify fields are sorted by order
        print("\n📊 Test 3: Verify Fields Order")
        self.verify_fields_sorted_by_order(active_fields)
        
        # Test 4: Verify all fields are active
        print("\n✅ Test 4: Verify All Fields Active")
        self.verify_all_fields_active(active_fields)
        
        # Test 5: Verify field structure
        print("\n🏗️ Test 5: Verify Field Structure")
        self.verify_field_structure(active_fields)
        
        return True
    
    def run_comprehensive_test(self):
        """Run comprehensive admin search fields API tests"""
        print("🚀 Starting Admin Search Fields API Tests...")
        print("=" * 60)
        
        # Step 1: Register test users (admin and regular user)
        print("\n📝 Step 1: User Registration")
        self.admin_token, self.admin_id = self.register_test_user("admin")
        self.regular_user_token, self.regular_user_id = self.register_test_user("user")
        
        if not self.admin_token or not self.regular_user_token:
            print("❌ Cannot proceed without valid users")
            return False
        
        # Step 2: Test unauthorized access
        print("\n🔒 Step 2: Unauthorized Access Test")
        self.test_unauthorized_access()
        
        # Step 3: Test non-admin access
        print("\n🚫 Step 3: Non-Admin Access Test")
        self.test_non_admin_access(self.regular_user_token)
        
        # Step 4: Get initial search fields (should show default fields)
        print("\n📋 Step 4: Get Initial Search Fields")
        initial_fields = self.get_search_fields(self.admin_token)
        
        if initial_fields is None:
            print("❌ Cannot proceed without being able to get search fields")
            return False
        
        initial_count = len(initial_fields)
        self.log_result("Initial Fields Count", True, f"Found {initial_count} initial search fields")
        
        # Verify fields are sorted by order
        if initial_fields:
            orders = [field.get("order", 0) for field in initial_fields]
            is_sorted = orders == sorted(orders)
            self.log_result("Fields Order Verification", is_sorted, f"Fields {'are' if is_sorted else 'are not'} sorted by order")
        
        # Step 5: Create new search field (has_yard checkbox)
        print("\n💾 Step 5: Create New Search Field")
        new_field_data = {
            "name_fa": "حیاط دارد",
            "name_en": "has_yard",
            "field_type": "checkbox",
            "is_active": True,
            "order": 100
        }
        
        field_id, field_data = self.create_search_field(self.admin_token, new_field_data)
        
        if not field_id:
            print("❌ Cannot proceed without creating a field")
            return False
        
        # Step 6: Verify field was created correctly
        print("\n🔍 Step 6: Verify Created Field Data")
        if field_data:
            # Check required fields
            required_fields = ["id", "name_fa", "name_en", "field_type", "is_active", "order", "created_at"]
            missing_fields = [field for field in required_fields if field not in field_data]
            
            if not missing_fields:
                # Verify data integrity
                if (field_data["name_en"] == "has_yard" and 
                    field_data["field_type"] == "checkbox" and
                    field_data["name_fa"] == "حیاط دارد"):
                    self.log_result("Field Data Integrity", True, "All fields correct")
                else:
                    self.log_result("Field Data Integrity", False, "Data mismatch")
            else:
                self.log_result("Field Data Integrity", False, f"Missing fields: {missing_fields}")
        
        # Step 7: Test duplicate name_en (should fail)
        print("\n🚫 Step 7: Test Duplicate name_en")
        duplicate_field = {
            "name_fa": "حیاط دارد دوباره",
            "name_en": "has_yard",  # Same as previous
            "field_type": "text",
            "is_active": True,
            "order": 101
        }
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            response = self.session.post(
                f"{self.backend_url}/admin/search-fields",
                json=duplicate_field,
                headers=headers
            )
            
            if response.status_code == 400:
                self.log_result("Duplicate name_en Test", True, "Correctly rejected duplicate name_en (400)")
            else:
                self.log_result("Duplicate name_en Test", False, f"Should reject duplicate name_en but got: {response.status_code}")
        except Exception as e:
            self.log_result("Duplicate name_en Test", False, f"Error testing duplicate name_en: {str(e)}")
        
        # Step 8: Update the created field
        print("\n✏️ Step 8: Update Search Field")
        updated_field_data = {
            "name_fa": "حیاط دارد (ویرایش شده)",
            "name_en": "has_yard_updated",
            "field_type": "checkbox",
            "is_active": True,
            "order": 50
        }
        
        updated_field = self.update_search_field(self.admin_token, field_id, updated_field_data)
        
        if updated_field:
            if updated_field.get("name_fa") == "حیاط دارد (ویرایش شده)":
                self.log_result("Field Update Verification", True, "Field updated correctly")
            else:
                self.log_result("Field Update Verification", False, "Field update data mismatch")
        
        # Step 9: Create a select field with options
        print("\n📝 Step 9: Create Select Field with Options")
        select_field_data = {
            "name_fa": "نوع پارکینگ",
            "name_en": "parking_type",
            "field_type": "select",
            "options": [
                {"label": "ندارد", "value": "none"},
                {"label": "یک خودرو", "value": "single"},
                {"label": "دو خودرو", "value": "double"}
            ],
            "is_active": True,
            "order": 60
        }
        
        select_field_id, select_field_data_response = self.create_search_field(self.admin_token, select_field_data)
        
        if select_field_data_response and select_field_data_response.get("options"):
            options_count = len(select_field_data_response["options"])
            self.log_result("Select Field Options", True, f"Select field created with {options_count} options")
        else:
            self.log_result("Select Field Options", False, "Select field missing options")
        
        # Step 10: Get updated fields list
        print("\n📋 Step 10: Get Updated Fields List")
        updated_fields = self.get_search_fields(self.admin_token)
        
        if updated_fields:
            new_count = len(updated_fields)
            expected_count = initial_count + 2  # We added 2 fields
            
            if new_count == expected_count:
                self.log_result("Updated Fields Count", True, f"Field count increased correctly ({initial_count} → {new_count})")
            else:
                self.log_result("Updated Fields Count", False, f"Expected {expected_count} fields, got {new_count}")
        
        # Step 11: Test reordering fields
        print("\n🔄 Step 11: Test Field Reordering")
        if updated_fields and len(updated_fields) >= 2:
            # Get field IDs for reordering
            field_ids = [field["id"] for field in updated_fields]
            # Reverse the order
            reversed_field_ids = field_ids[::-1]
            
            reorder_success = self.reorder_search_fields(self.admin_token, reversed_field_ids)
            
            if reorder_success:
                # Verify reordering worked
                reordered_fields = self.get_search_fields(self.admin_token)
                if reordered_fields:
                    # Check if first field is now different
                    if reordered_fields[0]["id"] != updated_fields[0]["id"]:
                        self.log_result("Reorder Verification", True, "Fields reordered successfully")
                    else:
                        self.log_result("Reorder Verification", False, "Fields order unchanged after reorder")
        
        # Step 12: Delete the created fields
        print("\n🗑️ Step 12: Delete Created Fields")
        if field_id:
            delete_success_1 = self.delete_search_field(self.admin_token, field_id)
        
        if select_field_id:
            delete_success_2 = self.delete_search_field(self.admin_token, select_field_id)
        
        # Step 13: Verify deletion
        print("\n✅ Step 13: Verify Field Deletion")
        final_fields = self.get_search_fields(self.admin_token)
        
        if final_fields:
            final_count = len(final_fields)
            if final_count == initial_count:
                self.log_result("Deletion Verification", True, f"Field count returned to initial ({final_count})")
            else:
                self.log_result("Deletion Verification", False, f"Expected {initial_count} fields after deletion, got {final_count}")
        
        # Step 14: Test deleting non-existent field
        print("\n🔍 Step 14: Delete Non-Existent Field Test")
        fake_field_id = str(uuid.uuid4())
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            response = self.session.delete(
                f"{self.backend_url}/admin/search-fields/{fake_field_id}",
                headers=headers
            )
            
            if response.status_code == 404:
                self.log_result("Delete Non-Existent Field", True, "Correctly returned 404 for non-existent field")
            else:
                self.log_result("Delete Non-Existent Field", False, f"Expected 404, got {response.status_code}")
                
        except Exception as e:
            self.log_result("Delete Non-Existent Field", False, f"Error testing non-existent field: {str(e)}")
        
        # Final summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result["success"])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests} ✅")
        print(f"Failed: {failed_tests} ❌")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  - {result['test']}: {result['message']}")
        
        return failed_tests == 0

def main():
    """Main test execution"""
    print("🏠 Real Estate App - Property Deletion Testing")
    print("Testing Backend URL:", BACKEND_URL)
    print()
    
    tester = PropertyTester()
    
    # Run Property Deletion tests (as requested in the review)
    print("=" * 80)
    print("🚀 PROPERTY DELETION TESTING")
    print("=" * 80)
    
    deletion_success = tester.run_comprehensive_property_deletion_tests()
    
    # Show test summary
    print("\n" + "=" * 60)
    print("📊 PROPERTY DELETION TEST SUMMARY")
    print("=" * 60)
    
    deletion_tests = [result for result in tester.test_results]
    total_deletion_tests = len(deletion_tests)
    passed_deletion_tests = sum(1 for result in deletion_tests if result["success"])
    failed_deletion_tests = total_deletion_tests - passed_deletion_tests
    
    print(f"Total Property Deletion Tests: {total_deletion_tests}")
    print(f"Passed: {passed_deletion_tests} ✅")
    print(f"Failed: {failed_deletion_tests} ❌")
    if total_deletion_tests > 0:
        print(f"Success Rate: {(passed_deletion_tests/total_deletion_tests)*100:.1f}%")
    
    if failed_deletion_tests > 0:
        print("\n❌ FAILED PROPERTY DELETION TESTS:")
        for result in deletion_tests:
            if not result["success"]:
                print(f"  - {result['test']}: {result['message']}")
    
    # Final summary
    print("\n" + "=" * 80)
    print("📊 FINAL TEST SUMMARY")
    print("=" * 80)
    
    total_tests = len(tester.test_results)
    passed_tests = sum(1 for result in tester.test_results if result["success"])
    failed_tests = total_tests - passed_tests
    
    print(f"Total Tests: {total_tests}")
    print(f"Passed: {passed_tests} ✅")
    print(f"Failed: {failed_tests} ❌")
    if total_tests > 0:
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
    
    if failed_tests > 0:
        print("\n❌ FAILED TESTS:")
        for result in tester.test_results:
            if not result["success"]:
                print(f"  - {result['test']}: {result['message']}")
    
    overall_success = deletion_success and failed_tests == 0
    
    if overall_success:
        print("\n🎉 All Property Deletion tests passed! Backend APIs are working correctly.")
        exit(0)
    else:
        print("\n💥 Some tests failed. Please check the issues above.")
        exit(1)

if __name__ == "__main__":
    main()