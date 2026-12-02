import bcrypt from 'bcrypt';
import { createUser, 
    authenticateUser, 
    getAllUsers, 
    showVolinteeredProjects,
unvolunteerFromProject } from '../models/users.js';

const showUserRegistrationForm = (req, res) => {
    res.render('register', { title: 'Register' });
};

const processUserRegistrationForm = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Hash the password before storing it
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create the user in the database
        const userId = await createUser(name, email, passwordHash);

        // Redirect to the home page after successful registration
        req.flash('success', 'Registration successful! Please log in.');
        res.redirect('/');
    } catch (error) {
        console.error('Error registering user:', error);
        req.flash('error', 'An error occurred during registration. Please try again.');
        res.redirect('/register');
    }
};

const showLoginForm = (req, res) => {
    res.render('login', { title: 'Login' });
};

const processLoginForm = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await authenticateUser(email, password);
        if (user) {
            // Store user info in session
            req.session.user = user;
            req.flash('success', 'Login successful!');

            if (res.locals.NODE_ENV === 'development') {
                console.log('User logged in:', user);
            }

            res.redirect('/');
        } else {
            req.flash('error', 'Invalid email or password.');
            res.redirect('/login');
        }
    } catch (error) {
        console.error('Error during login:', error);
        req.flash('error', 'An error occurred during login. Please try again.');
        res.redirect('/login');
    }
};

const processLogout = async (req, res) => {
    if (req.session.user) {
        delete req.session.user;
    }

    req.flash('success', 'Logout successful!');
    res.redirect('/login');
};

const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'You must be logged in to access that page.');
        return res.redirect('/login');
    }
    next();
};


const showDashboard  = async (req, res) => {
    const title = "users";
    const user = req.session.user;
    const projects = await showVolinteeredProjects(user.user_id)
    var areThereProjects = false;
   
    if (projects.length === 0) {
    areThereProjects = false;
    }
    else {
    areThereProjects = true;    
    }
    
    console.log(projects)
    res.render('dashboard', { 
        title, user, projects, areThereProjects
    });
};


const requireRole = (role) => {
    return (req, res, next) => {
        //are you logged in
        if (!req.session || !req.session.user) {
            req.flash('error','please log in before visiting that page');
            return res.redirect('/login')
        };
        //do you have the role
        if (req.session.user.role_name !== role) {
            req.flash('error', 'you cannot access this page, you do not have permision');
            return res.redirect('/');
        }
        
        //if so go on
        next();
    }
};

const showUsersPage = async (req, res) =>{
    const title = "users";
    const users = await getAllUsers();
    res.render ("users", {title, users})
}

const processUnvolunteering = async (req, res) =>{
    const projectId = req.params.id;
    const user = req.session.user;

    await unvolunteerFromProject(user.user_id, projectId)
    req.flash('success', 'Unvolunteered successfully!');
    return res.redirect('/dashboard')

}

export { showUserRegistrationForm, 
    processUserRegistrationForm, 
    showLoginForm, 
    processLoginForm, 
    processLogout,
    requireLogin,
showDashboard,
requireRole,
showUsersPage,
processUnvolunteering };
