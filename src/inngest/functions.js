import { inngest } from "./client";
import { checkAndAddUser } from "@/configs/db";
import { updateCourseStatus } from "@/configs/db";
import { addChapters } from "@/configs/db";
import { createChapterModel } from "@/configs/aiModel";
import { updateflash } from "@/configs/db";
import { flashCardModel } from "@/configs/aiModel";
import { deleteFlashcard } from "@/configs/db";
import { quizModel } from "@/configs/aiModel";
import { deleteQuiz , updateQuiz } from "@/configs/db";
import { courseOutline } from "@/configs/aiModel";
import { createCourse , updateCourseLayout ,deletecourse} from "@/configs/db";

export const helloWorld = inngest.createFunction(
  { id: "hello-world" },
  { event: "test/hello.world" },
  async ({ event, step }) => {
    await step.sleep("wait-a-moment", "1s");
    return { event, body: "Hello, World!" };
  },
);


export const createUser = inngest.createFunction(
  { id: "create-user" },
  { event: "user.create" },
  async ({ event, step }) => {
    const {user} = event.data
    
    const result = await step.run('check and add user',async()=>{
      const response = await checkAndAddUser( user?.primaryEmailAddress.emailAddress, user?.fullName || 'name', false);
      console.log(response);
  
    })
    return 'success'
  
  },
);



export const GenerateNotes=inngest.createFunction(

  {id: 'generate-course'}, 
  {event:'notes.generate'},
   async({event,step})=>{
const {course}=event.data;



  })

  export const generateFlashCard=inngest.createFunction(

    {id: 'generate-flash'}, 
    {event:'flash.generate'},
     async({event,step})=>{
      const {courseid,PROMPT}=event.data;

      const flashResult = await step.run('Generate flash cards',async()=>{
        let aiResult 
        try{
      const aiResp = await flashCardModel(PROMPT);
      console.log('aiResp flash-> ',aiResp  )
       aiResult = JSON.parse(aiResp.text);
       console.log('aiResult ->', aiResult)
         }catch(err){ 
           deleteFlashcard(courseid)
           return 'failed'
        }
    
      let dbRes = await updateflash( aiResult, courseid , 'completed' )
      return 'Success'

      })
     }
  )






  export const generateQuiz=inngest.createFunction(

    {id: 'generate-quiz'}, 
    {event:'quiz.generate'},
     async({event,step})=>{
      const {courseid,PROMPT}=event.data;

      const quizResult = await step.run('Generate quiz',async()=>{
        let aiResult //done till here 
        try{
      const aiResp = await quizModel(PROMPT);
       aiResult = JSON.parse(aiResp.text);
         }catch(err){ 
           deleteQuiz(courseid)
           return 'failed'
        }
    
      let dbRes = await updateQuiz( aiResult, courseid , 'completed' )
      return 'Success'

      })
     }
  )







  export const generateCourseAndCh = inngest.createFunction(

    {id: 'generate-courseandch'}, 
    {event:'courseandch.generate'},
     async({event,step})=>{
      const {PROMPT , courseinfo}=event.data;
        
      const courseResult = await step.run('Generate course',async()=>{
        
        try{
          const aiResp = await courseOutline(PROMPT);

          const aiResult = JSON.parse(aiResp.text);
          const res = await updateCourseLayout( courseinfo.courseid , aiResult)
          return  {status: 'success' , course : res.data[0] }
        }catch(err){
             console.log(err)
              deletecourse(courseinfo.courseid)
             return  {status: 'failed' }
        }
      })
    
    

      const notesResult = await step.run('Generate Chapter Notes',async()=>{

        let {course , status} =  courseResult

        if(status === 'success' ){

        const chapters  = course?.courselayout?.chapters
        let index = 0;
    
        for (const chapter of chapters) {
          const PROMPT = `Generate exam material detail content for each chapter based on the chapter data provided.
          Make sure to includes all topic point in the content, make sure to give content in HTML format (Do not Add HTMLK, Head, Body, title tag), The chapter is
          CHAPTER DATA: ${JSON.stringify(chapter)}
          I want you to give me answer in this format only  like "content" :  then html content
          
          CONTENT GENERATION RULES:
          1. HTML STRUCTURE:
            - Use <h2> for chapter title (or main heading)
            - Use <h3> for each topic/sub-topic
            - Use <p> for explanatory paragraphs
            - Use <strong> if needed
            - Use <code> if needed
          
          2. CONTENT REQUIREMENTS:
             - Cover ALL topics mentioned in the chapter data
          
          3. FORMAT SPECIFICS:
             - Do NOT include <html>, <head>, <body>, or <title> tags
             - Output must be valid HTML fragment
             - Ensure proper nesting (h2 → h3 → p)
             - Use semantic HTML where appropriate
          
          4. OUTPUT FORMAT:
             - Return ONLY a valid JSON object with "content" key
             - The value of "content" must be the HTML string
          
          Now generate content for the provided chapter data, following all rules above.`;
      
          const aiResp = await createChapterModel(PROMPT);
              
    
            const aiResult = aiResp.text;
    
          
          const dbres = await addChapters(course?.courseid, index, aiResult);
        
          index = index + 1; // Increment index after awaiting the async operation
        }
        return {status : 'success' , course : course}

      }else{
        return {status : 'failed'}
      }
      })
      
       const updateStatusRes = await step.run('Update course status to ready',async()=>{
           
        let {status , course} = notesResult 
        
        if(status === 'success'){
          console.log(course.courseid)
                 let res = await updateCourseStatus(course.courseid) 
             return 'Success'
      }else{
        return 'failed'
      } })
     
    
    
    
    }

  )