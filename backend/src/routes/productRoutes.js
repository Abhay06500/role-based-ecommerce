const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getProducts);
router.get('/my', protect, authorize('sales', 'admin'), getMyProducts);
router.get('/:id', getProduct);

router.post(
  '/',
  protect,
  authorize('sales', 'admin'),
  upload.single('image'),
  createProduct
);

router.put(
  '/:id',
  protect,
  authorize('sales', 'admin'),
  upload.single('image'),
  updateProduct
);

router.delete(
  '/:id',
  protect,
  authorize('sales', 'admin'),
  deleteProduct
);

module.exports = router;
