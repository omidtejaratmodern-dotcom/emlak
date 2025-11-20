#!/usr/bin/env python3
"""
Backend API Test Suite for Admin Search Fields Management Endpoints
Tests the following endpoints:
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
BACKEND_URL = "https://homesearch-app-4.preview.emergentagent.com/api"

class AdminSearchFieldsTester:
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
    
    def run_comprehensive_test(self):
        """Run comprehensive saved search API tests"""
        print("🚀 Starting Saved Search API Tests...")
        print("=" * 60)
        
        # Step 1: Register two test users
        print("\n📝 Step 1: User Registration")
        self.user1_token, self.user1_id = self.register_test_user("1")
        self.user2_token, self.user2_id = self.register_test_user("2")
        
        if not self.user1_token or not self.user2_token:
            print("❌ Cannot proceed without valid users")
            return False
        
        # Step 2: Test unauthorized access
        print("\n🔒 Step 2: Unauthorized Access Test")
        self.test_unauthorized_access(None)
        
        # Step 3: Create saved search for User 1
        print("\n💾 Step 3: Create Saved Search")
        test_filters = {
            "city": "تهران",
            "property_type": "apartment", 
            "bedrooms": 2,
            "min_price": 1000000,
            "max_price": 5000000,
            "listing_type": "rent"
        }
        
        search_id, search_data = self.create_saved_search(
            self.user1_token,
            "آپارتمان دو خوابه تهران",
            test_filters
        )
        
        if not search_id:
            print("❌ Cannot proceed without valid saved search")
            return False
        
        # Step 4: Verify saved search was created correctly
        print("\n🔍 Step 4: Verify Saved Search Data")
        if search_data:
            # Check required fields
            required_fields = ["id", "name", "filters", "notify", "user_id", "created_at"]
            missing_fields = [field for field in required_fields if field not in search_data]
            
            if not missing_fields:
                # Verify data integrity
                if (search_data["name"] == "آپارتمان دو خوابه تهران" and 
                    search_data["filters"] == test_filters and
                    search_data["user_id"] == self.user1_id):
                    self.log_result("Saved Search Data Integrity", True, "All fields correct")
                else:
                    self.log_result("Saved Search Data Integrity", False, "Data mismatch", {
                        "expected_name": "آپارتمان دو خوابه تهران",
                        "actual_name": search_data.get("name"),
                        "expected_user_id": self.user1_id,
                        "actual_user_id": search_data.get("user_id")
                    })
            else:
                self.log_result("Saved Search Data Integrity", False, f"Missing fields: {missing_fields}")
        
        # Step 5: Get saved searches list
        print("\n📋 Step 5: Get Saved Searches List")
        searches_list = self.get_saved_searches(self.user1_token)
        
        if searches_list:
            # Verify the created search is in the list
            found_search = None
            for search in searches_list:
                if search.get("id") == search_id:
                    found_search = search
                    break
            
            if found_search:
                self.log_result("Search in List Verification", True, "Created search found in list")
            else:
                self.log_result("Search in List Verification", False, "Created search not found in list")
        
        # Step 6: Test cross-user access
        print("\n🚫 Step 6: Cross-User Access Test")
        self.test_cross_user_access(self.user1_token, self.user2_token, search_id)
        
        # Step 7: Create another saved search for more comprehensive testing
        print("\n💾 Step 7: Create Second Saved Search")
        test_filters_2 = {
            "city": "اصفهان",
            "property_type": "villa",
            "bedrooms": 3,
            "listing_type": "sale"
        }
        
        search_id_2, _ = self.create_saved_search(
            self.user1_token,
            "ویلای سه خوابه اصفهان",
            test_filters_2
        )
        
        # Step 8: Verify multiple searches
        print("\n📊 Step 8: Multiple Searches Verification")
        searches_list_updated = self.get_saved_searches(self.user1_token)
        
        if searches_list_updated and len(searches_list_updated) >= 2:
            self.log_result("Multiple Searches Test", True, f"User has {len(searches_list_updated)} saved searches")
        else:
            self.log_result("Multiple Searches Test", False, f"Expected at least 2 searches, got {len(searches_list_updated) if searches_list_updated else 0}")
        
        # Step 9: Delete first saved search
        print("\n🗑️ Step 9: Delete Saved Search")
        delete_success = self.delete_saved_search(self.user1_token, search_id)
        
        # Step 10: Verify deletion
        print("\n✅ Step 10: Verify Deletion")
        searches_after_delete = self.get_saved_searches(self.user1_token)
        
        if searches_after_delete:
            # Check that deleted search is not in the list
            deleted_search_found = any(search.get("id") == search_id for search in searches_after_delete)
            
            if not deleted_search_found:
                self.log_result("Deletion Verification", True, "Deleted search not found in list (correct)")
            else:
                self.log_result("Deletion Verification", False, "Deleted search still found in list")
        
        # Step 11: Test deleting non-existent search
        print("\n🔍 Step 11: Delete Non-Existent Search Test")
        fake_search_id = str(uuid.uuid4())
        headers = {"Authorization": f"Bearer {self.user1_token}"}
        
        try:
            response = self.session.delete(
                f"{self.backend_url}/saved-searches/{fake_search_id}",
                headers=headers
            )
            
            if response.status_code == 404:
                self.log_result("Delete Non-Existent Search", True, "Correctly returned 404 for non-existent search")
            else:
                self.log_result("Delete Non-Existent Search", False, f"Expected 404, got {response.status_code}")
                
        except Exception as e:
            self.log_result("Delete Non-Existent Search", False, f"Error testing non-existent search: {str(e)}")
        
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
    print("🏠 Real Estate App - Saved Search API Testing")
    print("Testing Backend URL:", BACKEND_URL)
    print()
    
    tester = SavedSearchTester()
    success = tester.run_comprehensive_test()
    
    if success:
        print("\n🎉 All tests passed! Saved Search API is working correctly.")
        exit(0)
    else:
        print("\n💥 Some tests failed. Please check the issues above.")
        exit(1)

if __name__ == "__main__":
    main()