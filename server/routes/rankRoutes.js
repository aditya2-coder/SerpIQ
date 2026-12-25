import express from "express";
import auth from "../middleware/auth.js";
import { addKeyword ,getKeywords , getKeyword, refreshKeyword,toggleKeyword ,deleteKeyword} from "../controllers/rankController.js";


const rankRouter = express.Router();

rankRouter.post('/add',auth,addKeyword);
rankRouter.get('/list',auth , getKeywords);
rankRouter.get('/:id',auth , getKeyword);
rankRouter.post('/":id/refresh',auth , refreshKeyword);
rankRouter.put('/":id/toggle',auth , toggleKeyword);
rankRouter.get('/":id', auth , deleteKeyword);

export default rankRouter ;