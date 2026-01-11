// import imagekit from "../config/imageKit.js";
// import Resume from "../models/Resume.js";
// import fs from 'fs';

// // controller for creating a new resume
// // POST: /api/resume/create
// export const createResume = async(req,res) =>{
//     try{
//       const userId = req.userId;
//       const {title} = req.body;

//     //   create new resume
//     const newResume = await Resume.create({userId,title})
//     // return success message
//      return res.status(201).json({message:'Resume created successfully' , resume:newResume})

//     }catch(error){
//         return res.status(400).json({message:error.message})

//     }
// }





// // controller for deleting a new resume
// // DELETE: /api/resume/delete
// export const deleteResume = async(req,res) =>{
//     try{
//       const userId = req.userId;
//       const {resumeId} = req.params;

//     await Resume.findOneAndDelete({userId , _id:resumeId})

//     //   return success message
//      return res.status(200).json({message:'Resume deleted successfully'})

//     }catch(error){
//         return res.status(400).json({message:error.message})

//     }
// }


// // get user resume by id
// // GET : /api/resumes/get
// export const getResumeById = async(req,res) =>{
//     try{
//       const userId = req.userId;
//       const {resumeId} = req.params;


//       const resume = await Resume.findOne({userId, _id:resumeId})

//       if(!resume){
//         return res.status(404).json({message:"Resume not found"})
//       }


//     resume.__v = undefined;
//     resume.createdAt = undefined;
//     resume.updatedAt = undefined;

//     return res.status(200).json({resume})

//     }catch(error){
//         return res.status(400).json({message:error.message})
//     }
// }


// // get resume by id public
// // GET :/api/resumes/public

// export const getPublicResumeById = async(req,res) =>{
//        try{
//         const {resumeId} = req.params;
//         const resume = await Resume.findOne({public:true , _id:resumeId})

//         if(!resume){
//             return res.status(404).json({message:"Resume not found"})
//         }
//         return res.status(200).json({resume})
//         }catch(error){
//            return res.status(400).json({message:error.message})
//        }
// }

// // controller for updating a resume
// // PUT :/api/resumes/update
// export const updateResume = async(req,res) =>{
//     try{
//       const userId = req.userId;
//       const {resumeId, resumeData,removeBackground} = req.body
//       const image = req.file;

//       let resumeDataCopy;
      
//       if(typeof resumeData === 'string')
//         {
//           resumeDataCopy = await JSON.parse(resumeData)
//         }else{
//           resumeDataCopy = structuredClone(resumeData)
//         }
      
//       if(image){
//         const imageBufferData = fs.createReadStream(image.path)
//       const response = await imagekit.files.upload({
//       file: imageBufferData,
//       fileName: 'resume.jpg',
//       folder:'user-resumes',
//       transformation:{
//         pre:'w-300,h-300,fo-face,z-0.75' + (removeBackground ? ',e-bgremove' : '' )
//       }
//       });

//       resumeDataCopy.personal_info.image = response.url
//     }


//       const resume = await Resume.findOneAndUpdate({userId, _id:resumeId} , {resumeData:resumeDataCopy} , {new:true})

//       return res.status(200).json({message:'Saved successfully',resume})
//     }catch(error){
//         return res.status(400).json({message:error.message})
//     }
// }



import imagekit from "../config/imageKit.js";
import Resume from "../models/Resume.js";
import fs from "fs";

// --------------------- CREATE RESUME -----------------------
export const createResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { title, resumeData, removeBackground } = req.body;
    const image = req.file;

    let resumeDataCopy = {};

    if (resumeData) {
      if (typeof resumeData === "string") {
        resumeDataCopy = JSON.parse(resumeData);
      } else {
        resumeDataCopy = structuredClone(resumeData);
      }
    }

    // Image upload if file exists
    if (image) {
      const imageBufferData = fs.createReadStream(image.path);
      const response = await imagekit.files.upload({
        file: imageBufferData,
        fileName: `resume_${Date.now()}.jpg`,
        folder: "user-resumes",
        transformation: {
          pre: "w-300,h-300,fo-face,z-0.75" + (removeBackground ? ",e-bgremove" : "")
        }
      });

      if (!resumeDataCopy.personal_info) resumeDataCopy.personal_info = {};
      resumeDataCopy.personal_info.image = response.url;
    }

    const newResume = await Resume.create({
      userId,
      title,
      resumeData: resumeDataCopy
    });

    return res.status(201).json({ message: "Resume created successfully", resume: newResume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// --------------------- DELETE RESUME -----------------------
export const deleteResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    const deleted = await Resume.findOneAndDelete({ userId, _id: resumeId });

    if (!deleted) {
      return res.status(404).json({ message: "Resume not found" });
    }

    return res.status(200).json({ message: "Resume deleted successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// --------------------- GET RESUME BY ID -----------------------
export const getResumeById = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    const resume = await Resume.findOne({ userId, _id: resumeId });

    if (!resume) return res.status(404).json({ message: "Resume not found" });

    // Clean unnecessary fields
    const responseResume = resume.toObject();
    delete responseResume.__v;
    delete responseResume.createdAt;
    delete responseResume.updatedAt;

    return res.status(200).json({ resume: responseResume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// --------------------- GET PUBLIC RESUME -----------------------
export const getPublicResumeById = async (req, res) => {
  try {
    const { resumeId } = req.params;

    const resume = await Resume.findOne({ _id: resumeId, public: true });

    if (!resume) return res.status(404).json({ message: "Resume not found" });

    return res.status(200).json({ resume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// --------------------- UPDATE RESUME -----------------------
export const updateResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId, resumeData, removeBackground } = req.body;
    const image = req.file;

    if (!resumeId) return res.status(400).json({ message: "Resume ID is required" });

    let resumeDataCopy = {};

    if (resumeData) {
      if (typeof resumeData === "string") {
        resumeDataCopy = JSON.parse(resumeData);
      } else {
        resumeDataCopy = structuredClone(resumeData);
      }
    }

    // Image upload if exists
    if (image) {
      const imageBufferData = fs.createReadStream(image.path);
      const response = await imagekit.files.upload({
        file: imageBufferData,
        fileName: `resume_${Date.now()}.jpg`,
        folder: "user-resumes",
        transformation: {
          pre: "w-300,h-300,fo-face,z-0.75" + (removeBackground ? ",e-bgremove" : "")
        }
      });

      if (!resumeDataCopy.personal_info) resumeDataCopy.personal_info = {};
      resumeDataCopy.personal_info.image = response.url;
    }

    const updatedResume = await Resume.findOneAndUpdate(
      { userId, _id: resumeId },
      { resumeData: resumeDataCopy },
      { new: true }
    );

    if (!updatedResume) return res.status(404).json({ message: "Resume not found" });

    return res.status(200).json({ message: "Resume updated successfully", resume: updatedResume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// --------------------- AI ENHANCE RESUME -----------------------
// Optional: you can call this route separately for AI enhancement
// Example: POST /api/resume/enhance
export const enhanceResumeAI = async (req, res) => {
  try {
    const { resumeId } = req.body;

    if (!resumeId) return res.status(400).json({ message: "Resume ID is required" });

    const resume = await Resume.findById(resumeId);

    if (!resume) return res.status(404).json({ message: "Resume not found" });

    // Example AI enhancement logic (pseudo)
    // You can integrate OpenAI / GPT API here
    resume.resumeData = {
      ...resume.resumeData,
      enhanced: true, // mark enhanced
      ai_summary: "This is an AI-enhanced summary..."
    };

    await resume.save();

    return res.status(200).json({ message: "AI Enhancement done", resume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
