const User = require('../models/User');

// Get profile
const getProfile = async (req, res) => {
    res.json(req.user);
};

// Update profile
const updateProfile = async (req, res) => {
    const updates = Object.keys(req.body);
    const allowedUpdates = ['name', 'avatar', 'bio'];
    const isValidOperation = updates.every(update => allowedUpdates.includes(update));

    if (!isValidOperation) {
        return res.status(400).json({ error: 'Invalid updates' });
    }

    try {
        updates.forEach(update => req.user[update] = req.body[update]);
        await req.user.save();
        res.json(req.user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Search users
const searchUsers = async (req, res) => {
    const { q } = req.query;
    try {
        const users = await User.find({
            name: { $regex: q, $options: 'i' }
        }).select('name email avatar faculty department');
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all faculties and departments
const getFacultiesDepartments = async (req, res) => {
    const faculties = [
        'Faculty of Engineering',
        'Faculty of Medicine',
        'Faculty of Science',
        'Faculty of Arts',
        'Faculty of Law',
        'Faculty of Business Administration',
        'Faculty of Education',
        'Faculty of Pharmacy',
        'Faculty of Dentistry',
        'Faculty of Agriculture'
    ];

    const departments = {
        'Faculty of Engineering': [
            'Computer Engineering',
            'Electrical Engineering',
            'Mechanical Engineering',
            'Civil Engineering',
            'Chemical Engineering'
        ],
        'Faculty of Medicine': [
            'General Medicine',
            'Surgery',
            'Pediatrics',
            'Internal Medicine',
            'Obstetrics and Gynecology'
        ],
        'Faculty of Science': [
            'Mathematics',
            'Physics',
            'Chemistry',
            'Biology',
            'Computer Science'
        ],
        'Faculty of Arts': [
            'Arabic Literature',
            'English Literature',
            'History',
            'Philosophy',
            'Sociology'
        ],
        'Faculty of Law': [
            'Public Law',
            'Private Law',
            'Criminal Law',
            'International Law'
        ],
        'Faculty of Business Administration': [
            'Accounting',
            'Finance',
            'Marketing',
            'Management',
            'Economics'
        ],
        'Faculty of Education': [
            'Educational Psychology',
            'Curriculum and Instruction',
            'Educational Administration'
        ],
        'Faculty of Pharmacy': [
            'Pharmaceutical Chemistry',
            'Pharmacology',
            'Clinical Pharmacy'
        ],
        'Faculty of Dentistry': [
            'Oral Surgery',
            'Orthodontics',
            'Periodontology'
        ],
        'Faculty of Agriculture': [
            'Agronomy',
            'Horticulture',
            'Animal Science'
        ]
    };

    res.json({ faculties, departments });
};

module.exports = {
    getProfile,
    updateProfile,
    searchUsers,
    getFacultiesDepartments
};