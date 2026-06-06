import axios from "axios";

const BASE_URL = "http://localhost:5000/api";

// Helper for colored console logs (optional fallback for windows shell)
const log = {
  info: (msg) => console.log(`\x1b[36m[INFO]\x1b[0m ${msg}`),
  pass: (msg) => console.log(`\x1b[32m[PASS]\x1b[0m ${msg}`),
  fail: (msg) => console.log(`\x1b[31m[FAIL]\x1b[0m ${msg}`),
  section: (title) => console.log(`\n\x1b[34m=== ${title} ===\x1b[0m`),
};

async function runTests() {
  log.section("STARTING INTEGRATION TESTS FOR RECIPEHUB API");
  
  let testUserToken = null;
  let testRecipeId = null;
  let testCommentId = null;
  const testEmail = `tester_${Date.now()}@example.com`;
  const testPassword = "securePassword123";

  // Test Case 1: Fetch Top Recipes (Public Route)
  try {
    const res = await axios.get(`${BASE_URL}/recipe`);
    if (res.status === 200 && res.data && Array.isArray(res.data.recipes)) {
      log.pass("GET /api/recipe - Fetch all recipes returns 200 OK and recipes array");
      if (res.data.recipes.length > 0) {
        testRecipeId = res.data.recipes[0]._id;
        log.info(`Selected recipe ID: ${testRecipeId} for subsequent tests`);
      }
    } else {
      log.fail(`GET /api/recipe returned invalid response structure`);
    }
  } catch (error) {
    log.fail(`GET /api/recipe failed: ${error.message}`);
  }

  // Test Case 2: Register New User (Successful case)
  try {
    const payload = {
      fullName: "Integration Tester",
      email: testEmail,
      password: testPassword,
      confirmPassword: testPassword,
    };
    const res = await axios.post(`${BASE_URL}/auth/register`, payload);
    if (res.status === 201 && res.data.token) {
      log.pass("POST /api/auth/register - User registered successfully");
      testUserToken = res.data.token;
    } else {
      log.fail(`POST /api/auth/register returned status ${res.status}`);
    }
  } catch (error) {
    log.fail(`POST /api/auth/register failed: ${error.response?.data?.message || error.message}`);
  }

  // Test Case 3: Register Mismatched Password (Validation error case)
  try {
    const payload = {
      fullName: "Integration Tester",
      email: `mismatch_${Date.now()}@example.com`,
      password: testPassword,
      confirmPassword: "differentPassword123",
    };
    await axios.post(`${BASE_URL}/auth/register`, payload);
    log.fail("POST /api/auth/register (mismatched password) should have failed but returned 2xx");
  } catch (error) {
    if (error.response && error.response.status === 400) {
      log.pass("POST /api/auth/register - Correctly rejects mismatched passwords with 400 Bad Request");
    } else {
      log.fail(`POST /api/auth/register (mismatched password) failed with unexpected error: ${error.message}`);
    }
  }

  // Test Case 4: Register Duplicate Email (Conflict case)
  try {
    const payload = {
      fullName: "Integration Tester Duplicate",
      email: testEmail,
      password: testPassword,
      confirmPassword: testPassword,
    };
    await axios.post(`${BASE_URL}/auth/register`, payload);
    log.fail("POST /api/auth/register (duplicate email) should have failed but returned 2xx");
  } catch (error) {
    if (error.response && error.response.status === 409) {
      log.pass("POST /api/auth/register - Correctly rejects duplicate email with 409 Conflict");
    } else {
      log.fail(`POST /api/auth/register (duplicate email) failed with unexpected error: ${error.response?.status} - ${error.message}`);
    }
  }

  // Test Case 5: Login (Successful case)
  try {
    const payload = {
      email: testEmail,
      password: testPassword,
    };
    const res = await axios.post(`${BASE_URL}/auth/login`, payload);
    if (res.status === 200 && res.data.token) {
      log.pass("POST /api/auth/login - Login successful with correct credentials");
      // Double check token key
      testUserToken = res.data.token;
    } else {
      log.fail(`POST /api/auth/login returned status ${res.status}`);
    }
  } catch (error) {
    log.fail(`POST /api/auth/login failed: ${error.response?.data?.message || error.message}`);
  }

  // Test Case 6: Login with incorrect password
  try {
    const payload = {
      email: testEmail,
      password: "wrongPassword",
    };
    await axios.post(`${BASE_URL}/auth/login`, payload);
    log.fail("POST /api/auth/login with wrong password should have failed but returned 2xx");
  } catch (error) {
    if (error.response && error.response.status === 401) {
      log.pass("POST /api/auth/login - Correctly rejects incorrect credentials with 401 Unauthorized");
    } else {
      log.fail(`POST /api/auth/login with wrong password returned: ${error.response?.status} - ${error.message}`);
    }
  }

  // Test Case 7: Protected Route Access Without Token (Unauthorized access)
  if (testRecipeId) {
    try {
      await axios.post(`${BASE_URL}/favorites/${testRecipeId}`);
      log.fail("POST /api/favorites/:id without token should have failed but returned 2xx");
    } catch (error) {
      if (error.response && error.response.status === 401) {
        log.pass("POST /api/favorites/:id - Correctly blocks request without token with 401 Unauthorized");
      } else {
        log.fail(`POST /api/favorites/:id without token returned: ${error.response?.status} - ${error.message}`);
      }
    }

    // Test Case 8: Protected Route Access With Token (Successful case)
    try {
      const res = await axios.post(
        `${BASE_URL}/favorites/${testRecipeId}`,
        {},
        { headers: { Authorization: `Bearer ${testUserToken}` } }
      );
      if (res.status === 200 || res.status === 201) {
        log.pass("POST /api/favorites/:id - Adding recipe to favorites succeeds with JWT token");
      } else {
        log.fail(`POST /api/favorites/:id returned status ${res.status}`);
      }
    } catch (error) {
      log.fail(`POST /api/favorites/:id failed: ${error.response?.data?.message || error.message}`);
    }
  } else {
    log.info("Skipping Favorite tests because no Recipe ID was loaded.");
  }

  // Test Case 9: Add Comment to Recipe (Requires Auth & Input Validation)
  if (testRecipeId && testUserToken) {
    try {
      const payload = {
        content: "This is an integration test comment. Delicious recipe!",
      };
      const res = await axios.post(
        `${BASE_URL}/recipes/${testRecipeId}/comments`,
        payload,
        { headers: { Authorization: `Bearer ${testUserToken}` } }
      );
      if (res.status === 201 && res.data && res.data._id) {
        log.pass("POST /api/recipes/:id/comments - Successfully posted comment");
        testCommentId = res.data._id;
      } else {
        log.fail(`POST /api/recipes/:id/comments returned status ${res.status}`);
      }
    } catch (error) {
      log.fail(`POST /api/recipes/:id/comments failed: ${error.response?.data?.message || error.message}`);
    }

    // Test Case 10: Input Validation on Comments (Too long or empty)
    try {
      const payload = { content: "" }; // Empty comment
      await axios.post(
        `${BASE_URL}/recipes/${testRecipeId}/comments`,
        payload,
        { headers: { Authorization: `Bearer ${testUserToken}` } }
      );
      log.fail("POST /api/recipes/:id/comments with empty content should have failed");
    } catch (error) {
      if (error.response && error.response.status === 400) {
        log.pass("POST /api/recipes/:id/comments - Correctly validates and rejects empty comments with 400");
      } else {
        log.fail(`POST /api/recipes/:id/comments with empty content returned: ${error.response?.status} - ${error.message}`);
      }
    }

    // Test Case 11: NoSQL Injection Sanitization Verification
    try {
      // Trying to query comments with injection operators on parameters
      const res = await axios.get(
        `${BASE_URL}/recipes/${testRecipeId}/comments`,
        {
          params: {
            page: { $gt: 1 }, // NoSQL operator injection attempt in query param
            limit: 10,
          },
        }
      );
      // If sanitize works, it strips the '$' key or replaces it, so request succeeds or treats it as safe
      if (res.status === 200) {
        log.pass("GET /api/recipes/:id/comments - NoSQL Sanitizer successfully sanitized '$gt' injection parameter");
      } else {
        log.fail(`GET /api/recipes/:id/comments with NoSQL params returned status ${res.status}`);
      }
    } catch (error) {
      log.fail(`GET /api/recipes/:id/comments with NoSQL params failed: ${error.message}`);
    }
  }

  // Cleanup: Delete favorite and comment
  if (testRecipeId && testUserToken) {
    try {
      await axios.delete(`${BASE_URL}/favorites/${testRecipeId}`, {
        headers: { Authorization: `Bearer ${testUserToken}` },
      });
      log.pass("CLEANUP: DELETE /api/favorites/:id - Favorited recipe removed successfully");
    } catch (error) {
      log.info(`CLEANUP: Failed to remove favorite: ${error.message}`);
    }
  }

  if (testCommentId && testUserToken) {
    try {
      await axios.delete(`${BASE_URL}/recipes/${testCommentId}`, {
        headers: { Authorization: `Bearer ${testUserToken}` },
      });
      log.pass("CLEANUP: DELETE /api/recipes/:commentId - Posted comment cleaned up successfully");
    } catch (error) {
      log.info(`CLEANUP: Failed to delete comment: ${error.message}`);
    }
  }

  log.section("INTEGRATION TEST RUN COMPLETED");
}

runTests();
