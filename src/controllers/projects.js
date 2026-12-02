import { getAllProjects, 
    getUpcomingProjects, 
    getProjectDetails, 
    createProject, 
    updateProject,
    volinteerForProject,
isVolunteered} from '../models/projects.js';
import {getAllOrganizations} from '../models/organizations.js'
import{getcategorysByProjectId} from '../models/categories.js'
import { body, validationResult } from 'express-validator';

const showProjectsPage  = async (req, res) => {
    const projects = await getUpcomingProjects(5);
    const title = 'Service Projects';
    res.render('projects', { title, projects });
}

const showProjectDetailspage = async (req, res) => {
    const title = 'Project Details';
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    const categories = await getcategorysByProjectId(projectId);
    //isVolunteered
    var volunteered = false;
    try {
    const user = req.session.user;
    volunteered = await isVolunteered(projectId, user.user_id);
    } catch(e) {
    volunteered = false;
    }

    console.log(volunteered)
    res.render('project', {title, projectDetails, categories, volunteered});
}

const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Add New Service Project';

    res.render('new-project', { title, organizations });
}

const processNewProjectForm = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        // Loop through validation errors and flash them
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        // Redirect back to the new project form
        return res.redirect('/new-project');
    }

    // Extract form data from req.body
    const { title, description, location, date, organizationIds } = req.body;

    try {
        // Create the new project in the database
        const newProjectId = await createProject(
            title,
            description,
            location,
            date,
            organizationIds
        );

        req.flash('success', 'New service project created successfully!');
        res.redirect(`/project/${newProjectId}`);

    } catch (error) {
        console.error('Error creating new project:', error);
        req.flash('error', 'There was an error creating the service project.');
        res.redirect('/project/${newProjectId}');
    }
};

const projectValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('description')
        .trim()
        .notEmpty().withMessage('Description is required')
        .isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('location')
        .trim()
        .notEmpty().withMessage('Location is required')
        .isLength({ max: 200 }).withMessage('Location must be less than 200 characters'),
    body('date')
        .notEmpty().withMessage('Date is required')
        .isISO8601().withMessage('Date must be a valid date format'),
body('organizationIds')
    .toArray()
    .isArray({ min: 1 })
    .withMessage('Please select at least one organization'),

body('organizationIds.*')
    .isInt().withMessage('Organization IDs must be valid integers')
];

const showEditProjectForm = async (req, res) => {
    const title = 'Edit Project';
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    const organizations = await getAllOrganizations();

    res.render('edit-project', {title, projectDetails, organizations});
}

const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
        const results = validationResult(req);
    if (!results.isEmpty()) {
    // Validation failed - loop through errors
    results.array().forEach((error) => {
        req.flash('error', error.msg);
    });

    // Redirect back to the edit organization form
    return res.redirect('/edit-project/' + req.params.id);
    }

    const { title, description, location, date, organizationIds } = req.body;

    await updateProject(projectId, title, description, location, date, organizationIds);
    
    // Set a success flash message
    req.flash('success', 'Project updated successfully!');

    res.redirect(`/project/${projectId}`);


}

const prossessVolinteering = async (req, res) => {
    const projectId = req.params.id;
    const user = req.session.user;
    await volinteerForProject(user.user_id, projectId)

    req.flash('success', 'Volunteered successfully!');
    return res.redirect('/dashboard')
}


export {showProjectsPage, 
    showProjectDetailspage, 
    showNewProjectForm, 
    processNewProjectForm, 
    projectValidation,
    showEditProjectForm,
    processEditProjectForm,
    prossessVolinteering}