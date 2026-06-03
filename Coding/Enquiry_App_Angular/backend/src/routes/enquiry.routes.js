const express = require('express');
const enquiryController = require('../controllers/enquiry.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.post('/filter-enquiries', authorizeRoles('admin', 'agent'), enquiryController.filterEnquiries);
router.get('/get-enquiries', authorizeRoles('admin', 'agent'), enquiryController.getEnquiries);
router.get('/get-enquiry/:id', authorizeRoles('admin', 'agent'), enquiryController.getEnquiryById);
router.post('/create-enquiry', authorizeRoles('admin', 'agent'), enquiryController.createEnquiry);
router.put('/update-enquiry/:id', authorizeRoles('admin', 'agent'), enquiryController.updateEnquiry);
router.delete('/delete-enquiry/:id', authorizeRoles('admin'), enquiryController.deleteEnquiry);

router.get('/get-categories', authorizeRoles('admin', 'agent'), enquiryController.getCategories);
router.post('/create-category', authorizeRoles('admin'), enquiryController.createCategory);
router.put('/update-category/:id', authorizeRoles('admin'), enquiryController.updateCategory);
router.delete('/delete-category/:id', authorizeRoles('admin'), enquiryController.deleteCategory);

router.get('/get-statuses', authorizeRoles('admin', 'agent'), enquiryController.getStatuses);
router.post('/create-status', authorizeRoles('admin'), enquiryController.createStatus);
router.put('/update-status/:id', authorizeRoles('admin'), enquiryController.updateStatus);
router.delete('/delete-status/:id', authorizeRoles('admin'), enquiryController.deleteStatus);

module.exports = router;
