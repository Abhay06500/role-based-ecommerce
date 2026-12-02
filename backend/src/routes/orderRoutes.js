const express = require('express');
const {
  getMyOrders,
  getOrder,
  getSellerOrders,
  getAllOrders,
  updateOrderStatus,
  getAdminStats,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/my', getMyOrders);
router.get('/seller', authorize('sales', 'admin'), getSellerOrders);
router.get('/admin/all', authorize('admin'), getAllOrders);
router.get('/admin/stats', authorize('admin'), getAdminStats);
router.get('/:id', getOrder);
router.patch('/:id/status', authorize('admin'), updateOrderStatus);

module.exports = router;
