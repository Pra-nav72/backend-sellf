// to understand this: https://www.youtube.com/watch?v=Pj7NVA7j2zc
const asyncHandlers = (requestHandler) => (req, res, next) =>{
    Promise.resolve(requestHandler(req, res, next))
    .catch((err) => next(err))
}

// const asyncHandlers = (requestHandler) => 
// {  **********************using {} means you have to use 'return' ************** above using () not {}
//   return (req, res, next) =>{
//     Promise.resolve(requestHandler(req, res, next))
//     .catch((err) => next(err))
//   }
// }


export {asyncHandlers}


// SAME AS ABOVE WITH DIFFERENT APPROACH: <<< try to understand both of these usig AI >>>

// const asyncHandlers = (fn) => async (req, res, nex) => {
//     try {
//         await fn(req, res, next)
//     } catch (error) {
//         res.status(error.code || 500).json({
//             success: false,
//             message: error.message
//         })
//     }
// }