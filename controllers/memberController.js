import borrowModel from "../models/borrowModel.js"
import userModel from "../models/userModel.js"



async function getallborrowebooks(req,res){
    try {
        const user_id=req.user.id
        const page=req.query.page||1
        const limit = req.query.limit||10
        const borrowed_books = await borrowModel.find({userId:user_id}).sort({_id:-1}).skip(skip).limit(limit);
        const count = await borrowModel.countDocuments({ userId: user_id });
        if(borrowe_books.length==0) return res.status(200).json({message:"No books borrowed"})
        return res.json({
            message: "Data retrieved successfully",
            data: books,
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            count: count
        })
    } catch (error) {
        return res.status(500).json({message:error.message})
    }
}

async function getallmembers(req,res){
    try {
        const page=req.query.page||1
        const limit = req.query.limit||10
        const users = await userModel.find().sort({_id:-1}).skip(skip).limit(limit);
        const count = await userModel.countDocuments();
        if(users.length==0) return res.status(200).json({message:"No members present"})
        return res.json({
            message: "Data retrieved successfully",
            data: users,
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            count: count
        })
    } catch (error) {
        return res.status(500).json({message:error.message})
    }
}

async function deletemember(req,res){
    try {
        const id = req.params.id
        const user = await userModel.findById(id)
        if(!user) return res.status(404).json({message:'user not found'})
        await user.deleteOne()
        return res.status(200).json({message:'user deleted successfully'})
    } catch (error) {
        return res.status(500).json({message:error.message})
    }
}


export {getallborrowebooks,getallmembers,deletemember}
