#!/usr/bin/env python3
"""
Backend API Test Suite for Search Fields Endpoints
Tests the following endpoints:
- GET /api/search-fields (Get active search fields - public endpoint)
- GET /api/admin/search-fields (Get all search fields)
- POST /api/admin/search-fields (Create new search field)
- PUT /api/admin/search-fields/{field_id} (Update search field)
- DELETE /api/admin/search-fields/{field_id} (Delete search field)
- POST /api/admin/search-fields/reorder (Reorder search fields)
"""

import requests
import json
import uuid
from datetime import datetime

# Get backend URL from frontend .env
BACKEND_URL = "https://realestate-admin-19.preview.emergentagent.com/api"

class SearchFieldsTester:
    def __init__(self):
        self.backend_url = BACKEND_URL
        self.session = requests.Session()
        self.admin_token = None
        self.admin_id = None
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
        
        # Expected default fields
        expected_fields = ["search", "listing_type", "property_type", "city", "bedrooms", "price_range"]
        
        # Get field names from response
        field_names = [field.get("name_en") for field in fields if field.get("name_en")]
        
        # Check if all expected fields are present
        missing_fields = [field for field in expected_fields if field not in field_names]
        extra_fields = [field for field in field_names if field not in expected_fields]
        
        if not missing_fields and len(field_names) == len(expected_fields):
            self.log_result("Default Fields Verification", True, f"All 6 default fields present: {', '.join(expected_fields)}")
            return True
        else:
            error_msg = []
            if missing_fields:
                error_msg.append(f"Missing: {', '.join(missing_fields)}")
            if extra_fields:
                error_msg.append(f"Extra: {', '.join(extra_fields)}")
            if len(field_names) != len(expected_fields):
                error_msg.append(f"Expected 6 fields, got {len(field_names)}")
            
            self.log_result("Default Fields Verification", False, "; ".join(error_msg))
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
    print("🏠 Real Estate App - Search Fields API Testing")
    print("Testing Backend URL:", BACKEND_URL)
    print()
    
    tester = SearchFieldsTester()
    
    # Run public search fields test first (as requested)
    print("=" * 80)
    print("🌐 PUBLIC SEARCH FIELDS ENDPOINT TESTING")
    print("=" * 80)
    
    public_success = tester.run_public_search_fields_test()
    
    # Show public test summary
    print("\n" + "=" * 60)
    print("📊 PUBLIC SEARCH FIELDS TEST SUMMARY")
    print("=" * 60)
    
    public_tests = [result for result in tester.test_results]
    total_public_tests = len(public_tests)
    passed_public_tests = sum(1 for result in public_tests if result["success"])
    failed_public_tests = total_public_tests - passed_public_tests
    
    print(f"Total Public Tests: {total_public_tests}")
    print(f"Passed: {passed_public_tests} ✅")
    print(f"Failed: {failed_public_tests} ❌")
    if total_public_tests > 0:
        print(f"Success Rate: {(passed_public_tests/total_public_tests)*100:.1f}%")
    
    if failed_public_tests > 0:
        print("\n❌ FAILED PUBLIC TESTS:")
        for result in public_tests:
            if not result["success"]:
                print(f"  - {result['test']}: {result['message']}")
    
    # Ask if user wants to run admin tests too
    print("\n" + "=" * 80)
    print("🔧 ADMIN SEARCH FIELDS ENDPOINT TESTING")
    print("=" * 80)
    print("Note: Admin tests require user registration and authentication")
    
    # For automated testing, we'll run admin tests too
    admin_success = tester.run_comprehensive_test()
    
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
    
    overall_success = public_success and admin_success and failed_tests == 0
    
    if overall_success:
        print("\n🎉 All tests passed! Search Fields API is working correctly.")
        exit(0)
    else:
        print("\n💥 Some tests failed. Please check the issues above.")
        exit(1)

if __name__ == "__main__":
    main()