const {validateUser} = require('../services/auth');

function checkForAuthenticationCookie(cookieName) {
    return(req, res, next)=>{

        // Skip authentication check for home page
        if (req.path === '/' || req.path === '/user/signin' || req.path === '/user/signup' || req.path === '/user/logout') {
            return next();
        }
        const tokenCookieValue = req.cookies[cookieName];
        if(!tokenCookieValue) return next();
                
        try {
            const payload = validateUser(tokenCookieValue);
            req.user = payload;
        } catch (error) {
            // console.log(`cannot get payload: ${error}`);
            return res.redirect('/user/signin');
        }

       return next();

        
    }
}

function requireAuthentication(req, res, next){
    if(!req.user){
        return res.status(201).redirect('/user/signin');
    }
    next();
}

module.exports = {checkForAuthenticationCookie, requireAuthentication};