/**
 * Test utility for CRUD operations against the local dev API
 * Usage: Import functions and call them directly or from browser console
 * 
 * Example:
 *   import { testApi } from './case-api-dev-test.mjs';
 *   await testApi.create({ title: "Test Case", ... });
 */

import { createCaseApiDev } from './case-api-dev.mjs';

// Initialize the dev API client
const devApi = createCaseApiDev({ baseUrl: "https://localhost:7205" });

export const testApi = {
  /**
   * CREATE: Add a new case to the database
   * @param {Object} caseData - Case data
   * @returns {Promise<Object>} Created case with ID
   */
  create: async (caseData) => {
    try {
      console.log('Creating case...', caseData);
      const result = await devApi.create(caseData);
      console.log('✓ Case created:', result);
      return result;
    } catch (error) {
      console.error('✗ Create failed:', error.message);
      throw error;
    }
  },

  /**
   * READ: Retrieve a single case by ID
   * @param {string} caseId - Case ID
   * @returns {Promise<Object>} Case data
   */
  read: async (caseId) => {
    try {
      console.log(`Reading case ${caseId}...`);
      const result = await devApi.get(caseId);
      console.log('✓ Case retrieved:', result);
      return result;
    } catch (error) {
      console.error('✗ Read failed:', error.message);
      throw error;
    }
  },

  /**
   * READ: List all cases
   * @returns {Promise<Array>} Array of cases
   */
  list: async () => {
    try {
      console.log('Listing all cases...');
      const result = await devApi.list();
      console.log('✓ Cases retrieved:', result);
      return result;
    } catch (error) {
      console.error('✗ List failed:', error.message);
      throw error;
    }
  },

  /**
   * UPDATE: Modify an existing case
   * @param {string} caseId - Case ID
   * @param {Object} caseData - Updated case data
   * @returns {Promise<Object>} Updated case
   */
  update: async (caseId, caseData) => {
    try {
      console.log(`Updating case ${caseId}...`, caseData);
      const result = await devApi.update(caseId, caseData);
      console.log('✓ Case updated:', result);
      return result;
    } catch (error) {
      console.error('✗ Update failed:', error.message);
      throw error;
    }
  },

  /**
   * DELETE: Remove a case from the database
   * @param {string} caseId - Case ID
   * @returns {Promise<null>}
   */
  delete: async (caseId) => {
    try {
      console.log(`Deleting case ${caseId}...`);
      await devApi.delete(caseId);
      console.log(`✓ Case ${caseId} deleted`);
    } catch (error) {
      console.error('✗ Delete failed:', error.message);
      throw error;
    }
  },

  /**
   * SUBMIT: Submit case as draft
   * @param {string} caseId - Case ID
   * @param {Object} caseData - Case data
   * @returns {Promise<Object>} Submitted case
   */
  submitDraft: async (caseId, caseData) => {
    try {
      console.log(`Submitting case ${caseId} as draft...`, caseData);
      const result = await devApi.submitDraft(caseId, caseData);
      console.log('✓ Case submitted as draft:', result);
      return result;
    } catch (error) {
      console.error('✗ Submit draft failed:', error.message);
      throw error;
    }
  },

  /**
   * SUBMIT: Submit case as completed
   * @param {string} caseId - Case ID
   * @param {Object} caseData - Case data
   * @returns {Promise<Object>} Submitted case
   */
  submitCompleted: async (caseId, caseData) => {
    try {
      console.log(`Submitting case ${caseId} as completed...`, caseData);
      const result = await devApi.submitCompleted(caseId, caseData);
      console.log('✓ Case submitted as completed:', result);
      return result;
    } catch (error) {
      console.error('✗ Submit completed failed:', error.message);
      throw error;
    }
  },

  /**
   * Full CRUD test sequence
   * Creates, reads, updates, and deletes a test case
   */
  fullTest: async () => {
    console.log('\n=== Starting Full CRUD Test ===\n');
    
    const testCase = {
      title: "Test Case - CRUD Demo",
      requestType: "CR",
      workType: "Clinical Lab",
      priority: "Medium",
      requestSource: "Internal",
      effectiveDate: "2024-01-01",
      jurisdiction: "JH",
      code: "12345",
      descriptor: "Test Descriptor",
      issueSummary: "This is a test case for CRUD operations"
    };

    try {
      // CREATE
      console.log('\n1️⃣  CREATE - Adding new case...');
      const created = await testApi.create(testCase);
      const caseId = created.id;
      console.log(`Created case with ID: ${caseId}\n`);

      // READ
      console.log('2️⃣  READ - Retrieving the case...');
      const read = await testApi.read(caseId);
      console.log(`Read case: ${read.title}\n`);

      // UPDATE
      console.log('3️⃣  UPDATE - Modifying the case...');
      const updatedData = { ...testCase, priority: "High", issueSummary: "Updated summary for testing" };
      const updated = await testApi.update(caseId, updatedData);
      console.log(`Updated priority to: ${updated.priority}\n`);

      // LIST
      console.log('4️⃣  LIST - Retrieving all cases...');
      const allCases = await testApi.list();
      console.log(`Total cases in database: ${allCases?.length || 'unknown'}\n`);

      // DELETE
      console.log('5️⃣  DELETE - Removing the case...');
      await testApi.delete(caseId);
      console.log(`Deleted case ${caseId}\n`);

      console.log('✅ Full CRUD test completed successfully!\n');
      return { success: true, caseId };
    } catch (error) {
      console.error('\n❌ CRUD test failed:', error.message);
      return { success: false, error: error.message };
    }
  }
};

// Make testApi globally available in browser console
if (typeof window !== 'undefined') {
  window.testApi = testApi;
  console.log('✓ testApi is available in browser console');
  console.log('Usage examples:');
  console.log('  - testApi.create({...})');
  console.log('  - testApi.read(caseId)');
  console.log('  - testApi.list()');
  console.log('  - testApi.update(caseId, {...}, rowVersion)');
  console.log('  - testApi.delete(caseId)');
  console.log('  - testApi.fullTest() // Runs complete CRUD demo');
}

export default testApi;
