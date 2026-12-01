import {Router} from 'express';
import {summary,requestDeposit,requestWithdrawal,adminList,adminReview,updateCommission,adminAdjust,updateDepositInstructions} from '../controllers/walletController.js';
import {protect} from '../middleware/auth.js';import {adminOnly} from '../middleware/admin.js';
const router=Router();router.use(protect);router.get('/me',summary);router.post('/deposit',requestDeposit);router.post('/withdraw',requestWithdrawal);router.get('/admin/overview',adminOnly,adminList);router.patch('/admin/transactions/:id',adminOnly,adminReview);router.patch('/admin/referral-commission',adminOnly,updateCommission);router.patch('/admin/deposit-instructions',adminOnly,updateDepositInstructions);router.post('/admin/users/:userId/adjust',adminOnly,adminAdjust);export default router;
